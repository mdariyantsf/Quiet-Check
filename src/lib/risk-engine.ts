import { RiskInput, RiskLevel } from "./types";

const NEGATIVE_KEYWORDS = [
  "cold", "freezing", "sick", "pain", "help", "alone", "scared",
  "cannot", "can't", "not okay", "not fine", "bad", "worse", "hurt",
  "weak", "dizzy", "ঠান্ডা", "অসুস্থ", "সাহায্য", "একা", "ভয়", "খারাপ", "ব্যথা"
];

const POSITIVE_KEYWORDS = [
  "fine", "okay", "good", "alright", "warm", "safe", "ok", "well",
  "ঠিক আছি", "ভালো", "সমস্যা নেই", "ভাল"
];

function analyzeResponseText(text?: string): { score: number; reasons: string[] } {
  if (!text?.trim()) {
    return { score: 28, reasons: ["No response recorded — follow-up may be needed"] };
  }

  const lower = text.toLowerCase();
  let score = 0;
  const reasons: string[] = [];

  // Use phrase matching, but avoid treating a simple "not sick" as a positive signal.
  const hasNegative = NEGATIVE_KEYWORDS.some((word) => lower.includes(word));
  const hasPositive = POSITIVE_KEYWORDS.some((word) => lower.includes(word));

  if (hasNegative) {
    score += 18;
    reasons.push("Reply contains one or more concern-related terms");
  }
  if (hasPositive && !hasNegative) {
    score -= 10;
    reasons.push("Reply contains reassuring terms");
  }
  if (text.trim().length < 4) {
    score += 8;
    reasons.push("Very short reply — consider checking in again");
  }

  return { score: Math.max(0, Math.min(40, score)), reasons };
}

export function calculateRiskScore(input: RiskInput): { score: number; reasons: string[] } {
  let score = 0;
  const reasons: string[] = [];

  if (input.age >= 75) {
    score += 20;
    reasons.push("Age 75+ — higher winter vulnerability factor");
  } else if (input.age >= 65) {
    score += 14;
    reasons.push("Age 65+ — elevated winter vulnerability factor");
  } else if (input.age >= 55) {
    score += 8;
    reasons.push("Age 55+");
  }

  if (input.livesAlone) {
    score += 15;
    reasons.push("Lives alone");
  }
  if (input.hasMedicalCondition) {
    score += 12;
    reasons.push("Medical condition or additional support needs recorded");
  }

  const severity = Math.max(1, Math.min(10, input.weatherSeverity));
  score += Math.round(severity * 3.5);
  if (severity >= 8) reasons.push(`Extreme weather level selected (${severity}/10)`);
  else if (severity >= 5) reasons.push(`High weather severity selected (${severity}/10)`);

  const hours = Math.max(0, input.hoursSinceLastResponse);
  if (hours >= 24) {
    score += 25;
    reasons.push("No recorded response for 24+ hours");
  } else if (hours >= 12) {
    score += 18;
    reasons.push("No recorded response for 12+ hours");
  } else if (hours >= 6) {
    score += 10;
    reasons.push("No recorded response for 6+ hours");
  } else if (hours >= 3) {
    score += 5;
    reasons.push("No recorded response for 3+ hours");
  }

  const missed = Math.max(0, input.previousMissedCount ?? 0);
  if (missed > 0) {
    score += Math.min(15, missed * 5);
    reasons.push(`${missed} previous missed check-in(s)`);
  }

  const textAnalysis = analyzeResponseText(input.responseText);
  score += textAnalysis.score;
  reasons.push(...textAnalysis.reasons);

  return {
    score: Math.round(Math.max(0, Math.min(100, score))),
    reasons,
  };
}

export function getRiskLevel(score: number): RiskLevel {
  if (score >= 75) return "critical";
  if (score >= 55) return "high";
  if (score >= 35) return "medium";
  return "low";
}

export function shouldAlert(score: number, hoursSinceLastResponse: number): boolean {
  return score >= 70 || (score >= 50 && hoursSinceLastResponse >= 6) || hoursSinceLastResponse >= 18;
}

export function getAlertPriority(score: number): "family" | "family+neighbor" | "all" {
  if (score >= 75) return "all";
  if (score >= 55) return "family+neighbor";
  return "family";
}
