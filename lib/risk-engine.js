export function calculateRisk(indicators) {
  let score = 0;
  const explanations = [];

  if (indicators.sharedPhone) {
    score += 2;
    explanations.push({
      icon: "📱",
      text: `Customer shares phone number with ${indicators.sharedPhone} other customer(s)`,
      weight: "high",
    });
  }
  if (indicators.sharedAddress) {
    score += 2;
    explanations.push({
      icon: "🏠",
      text: `Address is associated with ${indicators.sharedAddress} other claimant(s)`,
      weight: "high",
    });
  }
  if (indicators.sharedRepairShop) {
    score += 2;
    explanations.push({
      icon: "🔧",
      text: `Repair shop also serviced ${indicators.sharedRepairShop} other claimant(s)`,
      weight: "high",
    });
  }
  if (indicators.vehiclePreviousClaims > 0) {
    score += 3;
    explanations.push({
      icon: "🚗",
      text: `Vehicle was involved in ${indicators.vehiclePreviousClaims} previous claim(s)`,
      weight: "critical",
    });
  }
  if (indicators.customerPreviousClaims > 2) {
    score += 2;
    explanations.push({
      icon: "📋",
      text: `Customer has filed ${indicators.customerPreviousClaims} previous claims`,
      weight: "high",
    });
  }
  if (indicators.flaggedRepairShop) {
    score += 3;
    explanations.push({
      icon: "🚨",
      text: "Repair shop is flagged for suspicious activity",
      weight: "critical",
    });
  }
  if (indicators.sharedBankAccount) {
    score += 3;
    explanations.push({
      icon: "🏦",
      text: `Bank account linked to ${indicators.sharedBankAccount} other customer(s)`,
      weight: "critical",
    });
  }
  if (indicators.fraudRingDetected) {
    score += 5;
    explanations.push({
      icon: "🕸️",
      text: "Customer is part of a detected fraud network",
      weight: "critical",
    });
  }

  const level =
    score >= 10
      ? "critical"
      : score >= 6
      ? "high"
      : score >= 3
      ? "medium"
      : "low";

  return { score, level, explanations };
}

export function getRiskColor(level) {
  return {
    critical: "text-red-600 bg-red-50 border-red-200",
    high: "text-orange-600 bg-orange-50 border-orange-200",
    medium: "text-yellow-600 bg-yellow-50 border-yellow-200",
    low: "text-green-600 bg-green-50 border-green-200",
  }[level];
}

export function getRiskBadgeColor(level) {
  return {
    critical: "bg-red-600",
    high: "bg-orange-500",
    medium: "bg-yellow-500",
    low: "bg-green-500",
  }[level];
}
