"use client";
import { useState, useCallback, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import ClaimSearch from "@/components/ClaimSearch";
import ClaimDetails from "@/components/ClaimDetails";
import RiskPanel from "@/components/RiskPanel";
import ConnectionGraph from "@/components/ConnectionGraph";
import FraudRingAlert from "@/components/FraudRingAlert";
import { ArrowLeft, RefreshCw } from "lucide-react";
import Link from "next/link";

function InvestigateContent() {
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [claimData, setClaimData] = useState(null);
  const [graphData, setGraphData] = useState(null);
  const [riskData, setRiskData] = useState(null);
  const [fraudData, setFraudData] = useState(null);
  const [currentId, setCurrentId] = useState("");

  const handleSearch = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    setClaimData(null);
    setGraphData(null);
    setRiskData(null);
    setFraudData(null);
    setCurrentId(id);

    try {
      const [claimRes, graphRes, riskRes, fraudRes] = await Promise.all([
        fetch(`/api/claims/${id}`),
        fetch(`/api/graph/${id}`),
        fetch(`/api/risk/${id}`),
        fetch(`/api/fraud-ring/${id}`),
      ]);

      if (!claimRes.ok) {
        const err = await claimRes.json();
        throw new Error(err.error || "Claim not found");
      }

      const [claim, graph, risk, fraud] = await Promise.all([
        claimRes.json(),
        graphRes.json(),
        riskRes.json(),
        fraudRes.json(),
      ]);

      setClaimData(claim);
      setGraphData(graph);
      setRiskData(risk);
      setFraudData(fraud);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const id = searchParams.get("id");
    if (id) handleSearch(id.toUpperCase());
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2 text-gray-500 hover:text-gray-800 transition-colors">
              <ArrowLeft className="w-4 h-4" />
              <span className="text-sm">Dashboard</span>
            </Link>
            <div className="w-px h-5 bg-gray-200" />
            <div className="flex items-center gap-2">
              <span className="text-xl">🔍</span>
              <span className="font-bold text-gray-800">Claim Investigation</span>
              {currentId && (
                <span className="text-sm text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full font-mono">
                  {currentId}
                </span>
              )}
            </div>
          </div>
          {currentId && (
            <button
              onClick={() => handleSearch(currentId)}
              className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        <ClaimSearch onSearch={handleSearch} loading={loading} />

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-red-700 text-sm flex items-center gap-2">
            <span>⚠️</span> {error}
          </div>
        )}

        {loading && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-200 p-6 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-4" />
                <div className="space-y-3">
                  <div className="h-3 bg-gray-100 rounded" />
                  <div className="h-3 bg-gray-100 rounded w-4/5" />
                  <div className="h-3 bg-gray-100 rounded w-3/5" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && claimData && (
          <>
            {fraudData?.detected && <FraudRingAlert data={fraudData} />}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="space-y-4">
                <ClaimDetails data={claimData} />
              </div>
              <div className="lg:col-span-2">
                <RiskPanel data={riskData} />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 p-5">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-lg">🕸️</span>
                <h2 className="font-semibold text-gray-800">Connection Graph</h2>
                <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                  {graphData?.nodes?.length || 0} nodes · {graphData?.edges?.length || 0} edges
                </span>
              </div>
              <ConnectionGraph data={graphData} />
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default function InvestigatePage() {
  return (
    <Suspense>
      <InvestigateContent />
    </Suspense>
  );
}
