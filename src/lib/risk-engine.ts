import { RiskInput, RiskLevel } from "./types";

const NEGATIVE_KEYWORDS = [
  "cold", "freezing", "sick", "pain", "help", "alone", "scared",
  "can't", "cannot", "not okay", "not fine", "bad", "worse", "hurt",
  "weak", "dizzy", "ঠান্ডা", "অসুস্থ", "সাহায্য", "একা", "ভয়", "খারাপ", "ব্যথা"
];

const POSITIVE_KEYWORDS = [
  "fine", "okay", "good", "alright", "warm", "safe", "ok", "well",
  "ঠিক আছি", "ভালো", "আছি", "সমস্যা নেই", "ভাল"
];

function analyzeResponseText(text?: string): { score: number; reasons: string[] } {
  const reasons: string[] = [];
  if (!text || text.trim().length === 0) {
    reasons.push("No response — silence can be the danger signal");
    return { score: 28, reasons };
  }

  const lower = text.toLowerCase();
  let score = 0;

  for (const word of NEGATIVE_KEYWORDS) {
    if (lower.includes(word)) {
      score += 12;
      reasons.push(`Worrying word found: "${word}"`);
    }
  }

  for (const word of POSITIVE_KEYWORDS) {
    if (lower.includes(word)) {
      score -= 8;
      reasons.push(`Reassuring word found: "${word}"`);
    }
  }

  if (text.trim().length < 4) {
    score += 10;
    reasons.push("Very short reply — may indicate difficulty");
  }

  return { score: Math.max(0, Math.min(40, score)), reasons };
}

export function calculateRiskScore(input: RiskInput): { score: number; reasons: string[] } {
  let score = 0;
  const reasons: string[] = [];

  if (input.age >= 75) {
    score += 20;
    reasons.push("Age 75+ — higher winter vulnerability");
  } else if (input.age >= 65) {
    score += 14;
    reasons.push("Age 65+ — elevated risk in cold weather");
  } else if (input.age >= 55) {
    score += 8;
    reasons.push("Age 55+");
  } else if (input.age <= 16) {
    score += 6;
    reasons.push("Young age");
  }

  if (input.livesAlone) {
    score += 15;
    reasons.push("Lives alone — no one nearby to notice trouble");
  }

  if (input.hasMedicalCondition) {
    score += 12;
    reasons.push("Has medical condition / special needs");
  }

  const weatherPoints = Math.round(input.weatherSeverity * 3.5);
  score += weatherPoints;
  if (input.weatherSeverity >= 8) {
    reasons.push(`Extreme weather (level ${input.weatherSeverity}/10)`);
  } else if (input.weatherSeverity >= 5) {
    reasons.push(`Harsh weather (level ${input.weatherSeverity}/10)`);
  }

  if (input.hoursSinceLastResponse >= 24) {
    score += 25;
    reasons.push("Silent for 24+ hours");
  } else if (input.hoursSinceLastResponse >= 12) {
    score += 18;
    reasons.push("Silent for 12+ hours");
  } else if (input.hoursSinceLastResponse >= 6) {
    score += 10;
    reasons.push("Silent for 6+ hours");
  } else if (input.hoursSinceLastResponse >= 3) {
    score += 5;
    reasons.push("Silent for 3+ hours");
  }

  if (input.previousMissedCount && input.previousMissedCount > 0) {
    const pts = Math.min(15, input.previousMissedCount * 5);
    score += pts;
    reasons.push(`Missed ${input.previousMissedCount} earlier check-in(s)`);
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
  if (score >= 70) return true;
  if (score >= 50 && hoursSinceLastResponse >= 6) return true;
  if (hoursSinceLastResponse >= 18) return true;
  return false;
}

export function getAlertPriority(score: number): "family" | "family+neighbor" | "all" {
  if (score >= 75) return "all";
  if (score >= 55) return "family+neighbor";
  return "family";
}
