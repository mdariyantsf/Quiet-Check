export type RiskLevel = "low" | "medium" | "high" | "critical";

export interface VulnerablePerson {
  id: string;
  name: string;
  phone?: string;
  age: number;
  livesAlone: boolean;
  hasMedicalCondition: boolean;
  notes?: string;
  createdAt: string;
}

export interface TrustedContact {
  id: string;
  personId: string;
  name: string;
  phone?: string;
  email?: string;
  relation: "family" | "neighbor" | "volunteer";
  priority: number;
}

export interface CheckIn {
  id: string;
  personId: string;
  sentAt: string;
  dueAt?: string;
  responseText?: string;
  respondedAt?: string;
  riskScore: number;
  riskLevel: RiskLevel;
  status: "pending" | "responded" | "missed" | "alerted";
  weatherSeverity: number;
  riskReasons?: string[];
}

export interface RiskInput {
  age: number;
  livesAlone: boolean;
  hasMedicalCondition: boolean;
  hoursSinceLastResponse: number;
  weatherSeverity: number;
  responseText?: string;
  previousMissedCount?: number;
}
