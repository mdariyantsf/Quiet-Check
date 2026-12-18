"use client";

import { useEffect, useState } from "react";
import { getPersons, getCheckInsByPerson, getContactsByPerson } from "@/lib/storage";
import { VulnerablePerson, CheckIn } from "@/lib/types";
import Link from "next/link";

export default function DashboardPage() {
  const [persons, setPersons] = useState<VulnerablePerson[]>([]);
  const [latestCheckIns, setLatestCheckIns] = useState<Record<string, CheckIn | null>>({});

  useEffect(() => {
    const all = getPersons();
    setPersons(all);
    const map: Record<string, CheckIn | null> = {};
    all.forEach((p) => {
      const checks = getCheckInsByPerson(p.id);
      map[p.id] = checks[0] || null;
    });
    setLatestCheckIns(map);
  }, []);

  const getRiskColor = (level?: string) => {
    switch (level) {
      case "critical": return "bg-red-100 text-red-800";
      case "high": return "bg-orange-100 text-orange-800";
      case "medium": return "bg-yellow-100 text-yellow-800";
      default: return "bg-green-100 text-green-800";
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-slate-500">People you are quietly watching over</p>
        </div>
        <Link href="/profile" className="btn-primary">+ Add Person</Link>
      </div>

      {persons.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-slate-600 mb-4">No one added yet.</p>
          <Link href="/profile" className="btn-primary">Add your first person</Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {persons.map((person) => {
            const lastCheck = latestCheckIns[person.id];
            const contacts = getContactsByPerson(person.id);

            return (
              <div
                key={person.id}
                className="card flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div>
                  <h2 className="font-semibold text-lg">{person.name}</h2>
                  <p className="text-sm text-slate-600">
                    Age {person.age}
                    {person.livesAlone && " • Lives alone"}
                    {person.hasMedicalCondition && " • Medical needs"}
                  </p>
                  <p className="text-sm text-slate-500 mt-1">
                    {contacts.length} trusted contact{contacts.length !== 1 ? "s" : ""}
                  </p>

                  {lastCheck && (
                    <div className="mt-2 flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-xs px-2 py-1 rounded-full font-medium ${getRiskColor(
                          lastCheck.riskLevel
                        )}`}
                      >
                        {lastCheck.riskLevel.toUpperCase()} ({lastCheck.riskScore})
                      </span>
                      <span className="text-xs text-slate-500">
                        {new Date(lastCheck.sentAt).toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <Link
                    href={`/contacts?personId=${person.id}`}
                    className="btn-secondary text-sm"
                  >
                    Contacts
                  </Link>
                  <Link
                    href={`/checkin?personId=${person.id}`}
                    className="btn-primary text-sm"
                  >
                    Send Check-in
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
