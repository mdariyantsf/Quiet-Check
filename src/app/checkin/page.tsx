"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { v4 as uuidv4 } from "uuid";
import {
  getPersonById,
  getCheckInsByPerson,
  saveCheckIn,
  getContactsByPerson,
} from "@/lib/storage";
import {
  calculateRiskScore,
  getRiskLevel,
  shouldAlert,
  getAlertPriority,
} from "@/lib/risk-engine";
import { VulnerablePerson, CheckIn, TrustedContact } from "@/lib/types";

function CheckInContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const personId = searchParams.get("personId");

  const [person, setPerson] = useState<VulnerablePerson | null>(null);
  const [contacts, setContacts] = useState<TrustedContact[]>([]);
  const [weatherSeverity, setWeatherSeverity] = useState(7);
  const [responseText, setResponseText] = useState("");
  const [currentCheckIn, setCurrentCheckIn] = useState<CheckIn | null>(null);
  const [step, setStep] = useState<"send" | "respond" | "result">("send");
  const [result, setResult] = useState<{
    score: number;
    level: string;
    alert: boolean;
    priority: string;
    reasons: string[];
  } | null>(null);

  useEffect(() => {
    if (!personId) return;
    const p = getPersonById(personId);
    if (p) {
      setPerson(p);
      setContacts(getContactsByPerson(personId));
    }
  }, [personId]);

  const handleSendCheckIn = () => {
    if (!person) return;

    const previous = getCheckInsByPerson(person.id);
    const lastResponded = previous.find((c) => c.respondedAt);
    const hoursSince = lastResponded
      ? (Date.now() - new Date(lastResponded.respondedAt!).getTime()) / (1000 * 60 * 60)
      : 48;

    const { score, reasons } = calculateRiskScore({
      age: person.age,
      livesAlone: person.livesAlone,
      hasMedicalCondition: person.hasMedicalCondition,
      hoursSinceLastResponse: hoursSince,
      weatherSeverity,
      previousMissedCount: previous.filter((c) => c.status === "missed").length,
    });

    const checkIn: CheckIn = {
      id: uuidv4(),
      personId: person.id,
      sentAt: new Date().toISOString(),
      riskScore: score,
      riskLevel: getRiskLevel(score),
      status: "pending",
      weatherSeverity,
      riskReasons: reasons,
    };

    saveCheckIn(checkIn);
    setCurrentCheckIn(checkIn);
    setStep("respond");
  };

  const handleSubmitResponse = () => {
    if (!person || !currentCheckIn) return;

    const previous = getCheckInsByPerson(person.id);
    const { score, reasons } = calculateRiskScore({
      age: person.age,
      livesAlone: person.livesAlone,
      hasMedicalCondition: person.hasMedicalCondition,
      hoursSinceLastResponse: 0.1,
      weatherSeverity: currentCheckIn.weatherSeverity,
      responseText,
      previousMissedCount: previous.filter((c) => c.status === "missed").length,
    });

    const level = getRiskLevel(score);
    const alertNeeded = shouldAlert(score, 0.1);
    const priority = getAlertPriority(score);

    const updated: CheckIn = {
      ...currentCheckIn,
      responseText,
      respondedAt: new Date().toISOString(),
      riskScore: score,
      riskLevel: level,
      status: alertNeeded ? "alerted" : "responded",
      riskReasons: reasons,
    };

    saveCheckIn(updated);
    setResult({ score, level, alert: alertNeeded, priority, reasons });
    setStep("result");
  };

  const handleMissed = () => {
    if (!person || !currentCheckIn) return;

    const previous = getCheckInsByPerson(person.id);
    const hoursSince = 12;

    const { score, reasons } = calculateRiskScore({
      age: person.age,
      livesAlone: person.livesAlone,
      hasMedicalCondition: person.hasMedicalCondition,
      hoursSinceLastResponse: hoursSince,
      weatherSeverity: currentCheckIn.weatherSeverity,
      previousMissedCount: previous.filter((c) => c.status === "missed").length + 1,
    });

    const level = getRiskLevel(score);
    const alertNeeded = shouldAlert(score, hoursSince);
    const priority = getAlertPriority(score);

    const updated: CheckIn = {
      ...currentCheckIn,
      riskScore: score,
      riskLevel: level,
      status: "missed",
      riskReasons: reasons,
    };

    saveCheckIn(updated);
    setResult({ score, level, alert: alertNeeded, priority, reasons });
    setStep("result");
  };

  if (!personId || !person) {
    return (
      <div className="card text-center py-10">
        <p className="text-slate-600">No person selected.</p>
        <a href="/dashboard" className="btn-primary mt-4 inline-block">Back to Dashboard</a>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Check-in</h1>
        <p className="text-slate-600">{person.name}</p>
      </div>

      {step === "send" && (
        <div className="card space-y-5">
          <div>
            <label className="label">
              Weather severity right now (1 = mild, 10 = extreme)
            </label>
            <input
              type="range"
              min={1}
              max={10}
              value={weatherSeverity}
              onChange={(e) => setWeatherSeverity(Number(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-sm text-slate-500 mt-1">
              <span>Mild</span>
              <span className="font-medium text-slate-800">{weatherSeverity}</span>
              <span>Extreme</span>
            </div>
          </div>
          <button onClick={handleSendCheckIn} className="btn-primary w-full">
            Send Gentle Check-in
          </button>
        </div>
      )}

      {step === "respond" && (
        <div className="card space-y-5">
          <div className="bg-primary-50 border border-primary-100 rounded-lg p-4">
            <p className="text-sm text-primary-800 mb-1">Message sent:</p>
            <p className="font-medium text-slate-800">
              &quot;Hi {person.name.split(" ")[0]}, just checking in on you during this weather.
              Are you doing okay? Reply when you can.&quot;
            </p>
          </div>

          <div>
            <label className="label">Their reply (type as them)</label>
            <textarea
              className="input"
              rows={3}
              value={responseText}
              onChange={(e) => setResponseText(e.target.value)}
              placeholder="e.g. I'm fine... or: feeling very cold and alone"
            />
          </div>

          <div className="flex gap-3">
            <button onClick={handleSubmitResponse} className="btn-primary flex-1">
              Submit Reply
            </button>
            <button onClick={handleMissed} className="btn-danger flex-1">
              No Reply
            </button>
          </div>
        </div>
      )}

      {step === "result" && result && (
        <div className="card space-y-5">
          <h2 className="text-xl font-semibold">Risk Analysis</h2>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-50 rounded-lg p-4 text-center">
              <p className="text-sm text-slate-500">Risk Score</p>
              <p className="text-3xl font-bold">{result.score}</p>
            </div>
            <div className="bg-slate-50 rounded-lg p-4 text-center">
              <p className="text-sm text-slate-500">Level</p>
              <p className="text-3xl font-bold capitalize">{result.level}</p>
            </div>
          </div>

          {result.reasons.length > 0 && (
            <div className="bg-slate-50 rounded-lg p-4">
              <p className="text-sm font-semibold text-slate-700 mb-2">
                Why this score?
              </p>
              <ul className="text-sm text-slate-600 space-y-1 list-disc list-inside">
                {result.reasons.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          )}

          {result.alert ? (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="font-semibold text-red-800">Alert triggered</p>
              <p className="text-sm text-red-700 mt-1">
                Notify: <strong>{result.priority}</strong>
              </p>
              {contacts.length > 0 ? (
                <ul className="mt-2 text-sm text-red-700 list-disc list-inside">
                  {contacts.map((c) => (
                    <li key={c.id}>
                      {c.name} ({c.relation})
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-red-600 mt-2">
                  No trusted contacts added yet — add some so alerts have somewhere to go.
                </p>
              )}
            </div>
          ) : (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="font-semibold text-green-800">No alert needed right now</p>
              <p className="text-sm text-green-700 mt-1">
                Situation looks manageable. Keep watching if weather worsens.
              </p>
            </div>
          )}

          <button onClick={() => router.push("/dashboard")} className="btn-primary w-full">
            Back to Dashboard
          </button>
        </div>
      )}
    </div>
  );
}

export default function CheckInPage() {
  return (
    <Suspense fallback={<div className="card text-center py-10">Loading...</div>}>
      <CheckInContent />
    </Suspense>
  );
}
