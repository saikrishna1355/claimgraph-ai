"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Shield, AlertTriangle, CheckCircle, Clock, Search, Database } from "lucide-react";

const STATUS_COLORS = {
  Approved: "bg-green-100 text-green-700 border-green-200",
  "Under Review": "bg-yellow-100 text-yellow-700 border-yellow-200",
  Flagged: "bg-red-100 text-red-700 border-red-200",
  Rejected: "bg-gray-100 text-gray-700 border-gray-200",
};

const STATUS_ICONS = {
  Approved: CheckCircle,
  "Under Review": Clock,
  Flagged: AlertTriangle,
};

export default function DashboardPage() {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [seedMsg, setSeedMsg] = useState("");
  const [error, setError] = useState(null);

  const fetchClaims = async () => {
    try {
      const res = await fetch("/api/claims-list");
      if (!res.ok) throw new Error("Failed to load claims");
      const data = await res.json();
      setClaims(data.claims || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchClaims(); }, []);

  const handleSeed = async () => {
    setSeeding(true);
    setSeedMsg("");
    try {
      const res = await fetch("/api/seed", { method: "POST" });
      const data = await res.json();
      setSeedMsg(data.message || "Seeded successfully");
      await fetchClaims();
    } catch {
      setSeedMsg("Seed failed — check database connection");
    } finally {
      setSeeding(false);
    }
  };

  const stats = {
    total: claims.length,
    flagged: claims.filter((c) => c.status === "Flagged").length,
    review: claims.filter((c) => c.status === "Under Review").length,
    approved: claims.filter((c) => c.status === "Approved").length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-xl">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">ClaimGraph AI</h1>
              <p className="text-xs text-gray-500">Insurance Fraud Investigation Platform</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleSeed}
              disabled={seeding}
              className="flex items-center gap-2 text-sm border border-gray-300 hover:border-blue-400 hover:text-blue-600 text-gray-600 px-4 py-2 rounded-xl transition-colors disabled:opacity-50"
            >
              <Database className="w-4 h-4" />
              {seeding ? "Seeding..." : "Seed Database"}
            </button>
            <Link
              href="/investigate"
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-xl text-sm font-medium transition-colors"
            >
              <Search className="w-4 h-4" />
              Investigate
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {seedMsg && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-3 text-green-700 text-sm">
            ✓ {seedMsg}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Claims" value={stats.total} icon={Shield} color="blue" />
          <StatCard label="Flagged" value={stats.flagged} icon={AlertTriangle} color="red" />
          <StatCard label="Under Review" value={stats.review} icon={Clock} color="yellow" />
          <StatCard label="Approved" value={stats.approved} icon={CheckCircle} color="green" />
        </div>

        {/* Claims Table */}
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-800">Recent Claims</h2>
            <span className="text-xs text-gray-400">{claims.length} records</span>
          </div>

          {loading ? (
            <div className="p-8 text-center">
              <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <div className="text-sm text-gray-400">Loading claims...</div>
            </div>
          ) : error ? (
            <div className="p-8 text-center text-red-500 text-sm">
              ⚠️ {error} — Is the database connected?
            </div>
          ) : claims.length === 0 ? (
            <div className="p-12 text-center">
              <div className="text-4xl mb-3">📭</div>
              <div className="text-gray-500 text-sm mb-4">No claims found. Seed the database to get started.</div>
              <button
                onClick={handleSeed}
                disabled={seeding}
                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-xl text-sm font-medium transition-colors"
              >
                {seeding ? "Seeding..." : "Seed Now"}
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                    <th className="px-6 py-3 text-left">Claim ID</th>
                    <th className="px-6 py-3 text-left">Customer</th>
                    <th className="px-6 py-3 text-left">Type</th>
                    <th className="px-6 py-3 text-right">Amount</th>
                    <th className="px-6 py-3 text-left">Date</th>
                    <th className="px-6 py-3 text-left">Status</th>
                    <th className="px-6 py-3 text-left">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {claims.map((claim) => {
                    const StatusIcon = STATUS_ICONS[claim.status] || Shield;
                    return (
                      <tr key={claim.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 font-mono text-sm font-semibold text-blue-600">
                          {claim.id}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700">{claim.customerName || "—"}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{claim.type}</td>
                        <td className="px-6 py-4 text-sm text-gray-800 text-right font-medium">
                          ₹{Number(claim.amount).toLocaleString("en-IN")}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">{claim.date}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border font-medium ${STATUS_COLORS[claim.status] || "bg-gray-100 text-gray-700 border-gray-200"}`}>
                            <StatusIcon className="w-3 h-3" />
                            {claim.status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <Link
                            href={`/investigate?id=${claim.id}`}
                            className="text-xs text-blue-600 hover:text-blue-800 font-medium hover:underline"
                          >
                            Investigate →
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, color }) {
  const colors = {
    blue: "bg-blue-50 text-blue-600 border-blue-100",
    red: "bg-red-50 text-red-600 border-red-100",
    yellow: "bg-yellow-50 text-yellow-600 border-yellow-100",
    green: "bg-green-50 text-green-600 border-green-100",
  };
  return (
    <div className={`rounded-2xl border p-5 ${colors[color]}`}>
      <div className="flex items-center justify-between mb-3">
        <Icon className="w-5 h-5" />
        <span className="text-3xl font-bold">{value}</span>
      </div>
      <div className="text-sm font-medium opacity-80">{label}</div>
    </div>
  );
}
