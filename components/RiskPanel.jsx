"use client";
import { ShieldAlert, ShieldCheck, ShieldX, Shield } from "lucide-react";
import { getRiskColor, getRiskBadgeColor } from "@/lib/risk-engine";

const LEVEL_ICONS = {
  critical: ShieldX,
  high: ShieldAlert,
  medium: Shield,
  low: ShieldCheck,
};

const LEVEL_LABELS = {
  critical: "CRITICAL RISK",
  high: "HIGH RISK",
  medium: "MEDIUM RISK",
  low: "LOW RISK",
};

export default function RiskPanel({ data }) {
  if (!data) return null;
  const { risk, indicators } = data;
  const Icon = LEVEL_ICONS[risk.level];
  const colorClass = getRiskColor(risk.level);
  const badgeColor = getRiskBadgeColor(risk.level);

  return (
    <div className={`rounded-2xl border p-5 ${colorClass}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <Icon className="w-6 h-6" />
          <div>
            <div className="text-xs font-medium opacity-70">Risk Level</div>
            <div className="text-lg font-bold">{LEVEL_LABELS[risk.level]}</div>
          </div>
        </div>
        <div className={`${badgeColor} text-white text-2xl font-bold w-14 h-14 rounded-full flex items-center justify-center shadow-lg`}>
          {risk.score}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-4">
        <Stat label="Risk Score" value={risk.score} />
        <Stat label="Indicators" value={risk.explanations.length} />
        <Stat label="Connections" value={
          (indicators.sharedPhone || 0) +
          (indicators.sharedAddress || 0) +
          (indicators.sharedRepairShop || 0)
        } />
      </div>

      <div className="space-y-2">
        <div className="text-xs font-semibold opacity-70 uppercase tracking-wide mb-2">
          Risk Indicators
        </div>
        {risk.explanations.length === 0 ? (
          <div className="text-sm opacity-70">No suspicious indicators found.</div>
        ) : (
          risk.explanations.map((exp, i) => (
            <div key={i} className="flex items-start gap-2 bg-white/50 rounded-lg p-2.5">
              <span className="text-base">{exp.icon}</span>
              <span className="text-xs leading-relaxed">{exp.text}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="bg-white/50 rounded-xl p-3 text-center">
      <div className="text-xl font-bold">{value}</div>
      <div className="text-xs opacity-70">{label}</div>
    </div>
  );
}
