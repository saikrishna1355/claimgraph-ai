"use client";
import { useState } from "react";
import { Search, AlertCircle } from "lucide-react";

export default function ClaimSearch({ onSearch, loading }) {
  const [value, setValue] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (value.trim()) onSearch(value.trim().toUpperCase());
  };

  const quickClaims = ["CLM-1042", "CLM-1006", "CLM-1008", "CLM-1002"];

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <Search className="w-5 h-5 text-blue-600" />
        <h2 className="font-semibold text-gray-800">Investigate a Claim</h2>
      </div>
      <form onSubmit={handleSubmit} className="flex gap-3">
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Enter Claim ID (e.g. CLM-1042)"
          className="flex-1 border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <button
          type="submit"
          disabled={loading || !value.trim()}
          className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white px-6 py-3 rounded-xl text-sm font-medium transition-colors flex items-center gap-2"
        >
          {loading ? (
            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <Search className="w-4 h-4" />
          )}
          Investigate
        </button>
      </form>
      <div className="mt-3 flex items-center gap-2 flex-wrap">
        <span className="text-xs text-gray-400">Quick access:</span>
        {quickClaims.map((c) => (
          <button
            key={c}
            onClick={() => { setValue(c); onSearch(c); }}
            className="text-xs bg-gray-100 hover:bg-blue-50 hover:text-blue-600 text-gray-600 px-3 py-1 rounded-full transition-colors"
          >
            {c}
          </button>
        ))}
      </div>
      <div className="mt-3 flex items-start gap-2 text-xs text-amber-600 bg-amber-50 rounded-lg p-3">
        <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
        <span>CLM-1042 and CLM-1006 contain fraud ring patterns — good starting points.</span>
      </div>
    </div>
  );
}
