"use client";
import { AlertTriangle, Users, GitBranch } from "lucide-react";

export default function FraudRingAlert({ data }) {
  if (!data || !data.detected) return null;

  return (
    <div className="bg-red-50 border border-red-200 rounded-2xl p-5">
      <div className="flex items-center gap-3 mb-4">
        <div className="bg-red-100 p-2 rounded-xl">
          <AlertTriangle className="w-5 h-5 text-red-600" />
        </div>
        <div>
          <div className="font-bold text-red-700 text-base">🚨 Potential Fraud Network Detected</div>
          <div className="text-xs text-red-500 mt-0.5">
            {data.size} connected customer(s) identified through shared entities
          </div>
        </div>
      </div>

      <div className="space-y-2">
        {data.members.map((member, i) => (
          <div key={i} className="bg-white rounded-xl border border-red-100 p-3 flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-red-100 rounded-full flex items-center justify-center text-xs font-bold text-red-600">
                {i + 1}
              </div>
              <div>
                <div className="text-sm font-semibold text-gray-800">{member.customerName}</div>
                <div className="text-xs text-gray-400">{member.customerId}</div>
              </div>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-1 text-xs text-gray-500">
                <GitBranch className="w-3 h-3" />
                {member.depth} hop{member.depth !== 1 ? "s" : ""} away
              </div>
              <div className="flex items-center gap-1 text-xs text-red-500 mt-1">
                <Users className="w-3 h-3" />
                {member.relatedClaims.length} claim(s)
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 text-xs text-red-600 bg-red-100 rounded-lg p-2.5">
        ⚠️ Recommend escalating this claim for manual investigation. All connected claims should be reviewed together.
      </div>
    </div>
  );
}
