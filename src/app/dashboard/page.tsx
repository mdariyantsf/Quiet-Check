"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { getPersons, getCheckInsByPerson, getContactsByPerson, deletePerson } from "@/lib/storage";
import { VulnerablePerson, CheckIn } from "@/lib/types";

const FOLLOW_UP_HOURS = 4;

export default function DashboardPage() {
  const [persons, setPersons] = useState<VulnerablePerson[]>([]);
  const [latestCheckIns, setLatestCheckIns] = useState<Record<string, CheckIn | null>>({});
  const [now, setNow] = useState(Date.now());

  const refresh = useCallback(() => {
    const all = getPersons();
    setPersons(all);
    const map: Record<string, CheckIn | null> = {};
    all.forEach((person) => {
      map[person.id] = getCheckInsByPerson(person.id)[0] || null;
    });
    setLatestCheckIns(map);
    setNow(Date.now());
  }, []);

  useEffect(() => {
    refresh();
    const interval = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(interval);
  }, [refresh]);

  const riskColor = (level?: string) => {
    switch (level) {
      case "critical": return "bg-red-100 text-red-800";
      case "high": return "bg-orange-100 text-orange-800";
      case "medium": return "bg-yellow-100 text-yellow-800";
      default: return "bg-green-100 text-green-800";
    }
  };

  const isOverdue = (check: CheckIn | null) =>
    !!check && check.status === "pending" &&
    now - new Date(check.dueAt || new Date(new Date(check.sentAt).getTime() + FOLLOW_UP_HOURS * 3600000).toISOString()).getTime() >= 0;

  const removePerson = (person: VulnerablePerson) => {
    const confirmed = window.confirm(`Delete ${person.name} and all locally saved contacts and check-in records for this person?`);
    if (!confirmed) return;
    deletePerson(person.id);
    refresh();
  };

  const alerts = persons.flatMap((person) => {
    const check = latestCheckIns[person.id];
    if (!check) return [];
    if (isOverdue(check)) return [{ person, check, label: "Overdue check-in" }];
    if (check.status === "missed" || check.status === "alerted" || check.riskLevel === "high" || check.riskLevel === "critical") {
      return [{ person, check, label: check.status === "missed" ? "No reply recorded" : "Follow-up recommended" }];
    }
    return [];
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-slate-500">Locally saved profiles and check-in activity</p>
        </div>
        <div className="flex gap-2">
          <button onClick={refresh} className="btn-secondary">Refresh</button>
          <Link href="/profile" className="btn-primary">+ Add Person</Link>
        </div>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <strong>Prototype limitation:</strong> data is stored in this browser only. The dashboard does not send messages or notify contacts. A high score is an experimental prompt for human follow-up, not a medical or emergency assessment.
      </div>

      {alerts.length > 0 && <section className="card border-red-200">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 className="text-lg font-semibold text-red-800">Needs review</h2>
          <span className="text-xs rounded-full bg-red-100 text-red-800 px-2 py-1">{alerts.length} item(s)</span>
        </div>
        <div className="space-y-3">
          {alerts.map(({ person, check, label }) => <div key={check.id} className="rounded-lg bg-red-50 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="font-semibold text-red-900">{person.name} — {label}</p>
              <p className="text-xs text-red-800">Score {check.riskScore}/100 · {check.riskLevel} · {new Date(check.sentAt).toLocaleString()}</p>
            </div>
            {check.status === "pending" ? <Link className="btn-primary text-sm" href={`/checkin?personId=${person.id}&checkInId=${check.id}`}>Review check-in</Link> : <Link className="btn-secondary text-sm" href={`/checkin?personId=${person.id}`}>New check-in</Link>}
          </div>)}
        </div>
      </section>}

      {persons.length === 0 ? <div className="card text-center py-12">
        <p className="text-slate-600 mb-4">No profiles have been added in this browser yet.</p>
        <Link href="/profile" className="btn-primary">Add a fictional demo profile</Link>
      </div> : <div className="grid gap-4">
        {persons.map((person) => {
          const check = latestCheckIns[person.id];
          const overdue = isOverdue(check || null);
          const contacts = getContactsByPerson(person.id);
          return <article key={person.id} className="card space-y-3">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
              <div>
                <h2 className="font-semibold text-lg">{person.name}</h2>
                <p className="text-sm text-slate-600">Age {person.age}{person.livesAlone ? " · Lives alone" : ""}{person.hasMedicalCondition ? " · Additional needs recorded" : ""}</p>
                <p className="text-sm text-slate-500 mt-1">{contacts.length} trusted contact(s)</p>
                {check && <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${riskColor(check.riskLevel)}`}>{check.riskLevel.toUpperCase()} · {check.riskScore}/100</span>
                  <span className="text-xs text-slate-500 capitalize">{check.status}</span>
                  <span className="text-xs text-slate-500">Created {new Date(check.sentAt).toLocaleString()}</span>
                  {overdue && <span className="text-xs font-semibold text-red-700">Follow-up target passed</span>}
                </div>}
              </div>
              <button onClick={() => removePerson(person)} className="btn-secondary text-sm">Delete profile</button>
            </div>
            <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3">
              <Link href={`/contacts?personId=${person.id}`} className="btn-secondary text-sm">Manage contacts</Link>
              {check?.status === "pending" ? <Link href={`/checkin?personId=${person.id}&checkInId=${check.id}`} className="btn-primary text-sm">Continue check-in</Link> : <Link href={`/checkin?personId=${person.id}`} className="btn-primary text-sm">Create check-in</Link>}
            </div>
          </article>;
        })}
      </div>}
    </div>
  );
}
