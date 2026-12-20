"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { v4 as uuidv4 } from "uuid";
import {
  getPersonById, getCheckInsByPerson, getCheckInById,
  saveCheckIn, getContactsByPerson,
} from "@/lib/storage";
import { calculateRiskScore, getRiskLevel, shouldAlert, getAlertPriority } from "@/lib/risk-engine";
import { VulnerablePerson, CheckIn, TrustedContact } from "@/lib/types";

const HOURS_MS = 60 * 60 * 1000;
const CHECKIN_WINDOW_HOURS = 4;

function CheckInContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const personId = searchParams.get("personId");
  const checkInId = searchParams.get("checkInId");

  const [person, setPerson] = useState<VulnerablePerson | null>(null);
  const [contacts, setContacts] = useState<TrustedContact[]>([]);
  const [weatherSeverity, setWeatherSeverity] = useState(7);
  const [responseText, setResponseText] = useState("");
  const [currentCheckIn, setCurrentCheckIn] = useState<CheckIn | null>(null);
  const [step, setStep] = useState<"send" | "respond" | "result">("send");
  const [result, setResult] = useState<{
    score: number; level: string; alert: boolean; priority: string; reasons: string[];
  } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!personId) return;
    const found = getPersonById(personId);
    if (!found) return;
    setPerson(found);
    setContacts(getContactsByPerson(personId));

    if (checkInId) {
      const existing = getCheckInById(checkInId);
      if (existing && existing.personId === personId && existing.status === "pending") {
        setCurrentCheckIn(existing);
        setWeatherSeverity(existing.weatherSeverity);
        setStep("respond");
      }
    }
  }, [personId, checkInId]);

  const previousChecks = () => getCheckInsByPerson(person!.id);
  const lastResponseHours = (checks: CheckIn[]) => {
    const responded = checks.find((item) => item.respondedAt);
    if (!responded?.respondedAt) return 48;
    return Math.max(0, (Date.now() - new Date(responded.respondedAt).getTime()) / HOURS_MS);
  };

  const handleSendCheckIn = () => {
    if (!person) return;
    setError("");
    const previous = previousChecks();
    const sentAt = new Date();
    const hoursSince = lastResponseHours(previous);
    const { score, reasons } = calculateRiskScore({
      age: person.age, livesAlone: person.livesAlone,
      hasMedicalCondition: person.hasMedicalCondition,
      hoursSinceLastResponse: hoursSince, weatherSeverity,
      previousMissedCount: previous.filter((c) => c.status === "missed").length,
    });
    const checkIn: CheckIn = {
      id: uuidv4(), personId: person.id, sentAt: sentAt.toISOString(),
      dueAt: new Date(sentAt.getTime() + CHECKIN_WINDOW_HOURS * HOURS_MS).toISOString(),
      riskScore: score, riskLevel: getRiskLevel(score), status: "pending",
      weatherSeverity, riskReasons: reasons,
    };
    try {
      saveCheckIn(checkIn);
      setCurrentCheckIn(checkIn);
      setStep("respond");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save this check-in.");
    }
  };

  const handleSubmitResponse = () => {
    if (!person || !currentCheckIn) return;
    if (!responseText.trim()) {
      setError("Enter the recorded reply first, or choose “Record no reply”.");
      return;
    }
    setError("");
    const previous = previousChecks().filter((c) => c.id !== currentCheckIn.id);
    const elapsed = Math.max(0, (Date.now() - new Date(currentCheckIn.sentAt).getTime()) / HOURS_MS);
    const { score, reasons } = calculateRiskScore({
      age: person.age, livesAlone: person.livesAlone,
      hasMedicalCondition: person.hasMedicalCondition,
      hoursSinceLastResponse: Math.min(lastResponseHours(previous), elapsed),
      weatherSeverity: currentCheckIn.weatherSeverity,
      responseText: responseText.trim(),
      previousMissedCount: previous.filter((c) => c.status === "missed").length,
    });
    const alertNeeded = shouldAlert(score, elapsed);
    const level = getRiskLevel(score);
    const updated: CheckIn = {
      ...currentCheckIn, responseText: responseText.trim(),
      respondedAt: new Date().toISOString(), riskScore: score, riskLevel: level,
      status: alertNeeded ? "alerted" : "responded", riskReasons: reasons,
    };
    try {
      saveCheckIn(updated);
      setCurrentCheckIn(updated);
      setResult({ score, level, alert: alertNeeded, priority: getAlertPriority(score), reasons });
      setStep("result");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save the reply.");
    }
  };

  const handleMissed = () => {
    if (!person || !currentCheckIn) return;
    setError("");
    const previous = previousChecks().filter((c) => c.id !== currentCheckIn.id);
    const elapsed = Math.max(0, (Date.now() - new Date(currentCheckIn.sentAt).getTime()) / HOURS_MS);
    const hoursSince = Math.max(elapsed, lastResponseHours(previous));
    const { score, reasons } = calculateRiskScore({
      age: person.age, livesAlone: person.livesAlone,
      hasMedicalCondition: person.hasMedicalCondition,
      hoursSinceLastResponse: hoursSince,
      weatherSeverity: currentCheckIn.weatherSeverity,
      previousMissedCount: previous.filter((c) => c.status === "missed").length + 1,
    });
    const level = getRiskLevel(score);
    const alertNeeded = shouldAlert(score, hoursSince);
    const updated: CheckIn = {
      ...currentCheckIn, status: "missed", riskScore: score,
      riskLevel: level, riskReasons: reasons,
    };
    try {
      saveCheckIn(updated);
      setCurrentCheckIn(updated);
      setResult({ score, level, alert: alertNeeded, priority: getAlertPriority(score), reasons });
      setStep("result");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not record the missed check-in.");
    }
  };

  if (!personId || !person) {
    return <div className="card text-center py-10">
      <p className="text-slate-600">Person not found in this browser.</p>
      <a href="/dashboard" className="btn-primary mt-4 inline-block">Back to Dashboard</a>
    </div>;
  }

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Check-in</h1>
        <p className="text-slate-600">{person.name}</p>
        <p className="text-xs text-slate-500 mt-1">Prototype simulation — no message is sent to the person.</p>
      </div>

      {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</div>}

      {step === "send" && <div className="card space-y-5">
        <div>
          <label className="label">Weather severity (manual selection: 1 = mild, 10 = extreme)</label>
          <input type="range" min={1} max={10} value={weatherSeverity}
            onChange={(e) => setWeatherSeverity(Number(e.target.value))} className="w-full" />
          <div className="flex justify-between text-sm text-slate-500 mt-1">
            <span>Mild</span><span className="font-semibold text-slate-800">{weatherSeverity}/10</span><span>Extreme</span>
          </div>
        </div>
        <p className="text-sm text-slate-600">A simulated check-in will be saved with a 4-hour follow-up target. Nothing is sent externally.</p>
        <button onClick={handleSendCheckIn} className="btn-primary w-full">Create Check-in Record</button>
      </div>}

      {step === "respond" && currentCheckIn && <div className="card space-y-5">
        <div className="bg-primary-50 border border-primary-100 rounded-lg p-4">
          <p className="text-sm text-primary-700 mb-1">Suggested check-in message (not sent):</p>
          <p className="font-medium text-slate-800">“Hi {person.name.split(" ")[0]}, just checking in on you during this weather. Are you doing okay? Reply when you can.”</p>
          <p className="text-xs text-slate-600 mt-2">Created {new Date(currentCheckIn.sentAt).toLocaleString()} · Follow-up target: {currentCheckIn.dueAt ? new Date(currentCheckIn.dueAt).toLocaleString() : "not set"}</p>
        </div>
        <div>
          <label className="label">Recorded reply (entered manually by the operator)</label>
          <textarea className="input" rows={3} value={responseText}
            onChange={(e) => setResponseText(e.target.value)}
            placeholder="Enter the reply that was received outside this prototype..." />
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <button onClick={handleSubmitResponse} className="btn-primary flex-1">Save Recorded Reply</button>
          <button onClick={handleMissed} className="btn-danger flex-1">Record No Reply</button>
        </div>
        <p className="text-xs text-slate-500">“Record No Reply” is a manual action; this prototype cannot detect silence automatically.</p>
      </div>}

      {step === "result" && result && <div className="card space-y-5">
        <h2 className="text-xl font-semibold">Risk Engine Result</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-slate-50 rounded-lg p-4 text-center">
            <p className="text-sm text-slate-500">Experimental score</p>
            <p className="text-3xl font-bold">{result.score}/100</p>
          </div>
          <div className="bg-slate-50 rounded-lg p-4 text-center">
            <p className="text-sm text-slate-500">Priority level</p>
            <p className="text-2xl font-bold capitalize">{result.level}</p>
          </div>
        </div>
        <div className="bg-slate-50 rounded-lg p-4">
          <p className="text-sm font-semibold text-slate-700 mb-2">Factors used</p>
          <ul className="text-sm text-slate-600 space-y-1 list-disc list-inside">
            {result.reasons.map((reason, index) => <li key={index}>{reason}</li>)}
          </ul>
        </div>
        {result.alert ? <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="font-semibold text-red-800">Follow-up recommended</p>
          <p className="text-sm text-red-700 mt-1">Suggested contact order: <strong>{result.priority}</strong>. No one has been notified by the prototype.</p>
          {contacts.length > 0 ? <ol className="mt-2 text-sm text-red-800 list-decimal list-inside">
            {contacts.filter((c) => result.priority === "all" || (result.priority === "family+neighbor" ? c.relation !== "volunteer" : c.relation === "family")).map((c) =>
              <li key={c.id}>{c.name} ({c.relation})</li>)}
          </ol> : <p className="text-sm mt-2">No trusted contacts are recorded.</p>}
        </div> : <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="font-semibold text-green-800">No follow-up threshold reached</p>
          <p className="text-sm text-green-700 mt-1">This score is not proof that the person is safe. Continue normal human follow-up.</p>
        </div>}
        <button onClick={() => router.push("/dashboard")} className="btn-primary w-full">Back to Dashboard</button>
      </div>}
    </div>
  );
}

export default function CheckInPage() {
  return <Suspense fallback={<div className="card text-center py-10">Loading...</div>}><CheckInContent /></Suspense>;
}
