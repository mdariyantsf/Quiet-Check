"use client";

import { useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { savePerson } from "@/lib/storage";
import { VulnerablePerson } from "@/lib/types";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    age: "",
    phone: "",
    livesAlone: false,
    hasMedicalCondition: false,
    notes: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const person: VulnerablePerson = {
      id: uuidv4(),
      name: form.name.trim(),
      age: Number(form.age),
      phone: form.phone.trim() || undefined,
      livesAlone: form.livesAlone,
      hasMedicalCondition: form.hasMedicalCondition,
      notes: form.notes.trim() || undefined,
      createdAt: new Date().toISOString(),
    };
    savePerson(person);
    router.push("/dashboard");
  };

  return (
    <div className="max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-2">Add Vulnerable Person</h1>
      <p className="text-slate-600 text-sm mb-6">
        Someone who may not call for help during a winter emergency.
      </p>

      <form onSubmit={handleSubmit} className="card space-y-5">
        <div>
          <label className="label">Full Name *</label>
          <input
            className="input"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Rahim Uddin"
          />
        </div>

        <div>
          <label className="label">Age *</label>
          <input
            className="input"
            type="number"
            required
            min={1}
            max={120}
            value={form.age}
            onChange={(e) => setForm({ ...form, age: e.target.value })}
          />
        </div>

        <div>
          <label className="label">Phone (optional)</label>
          <input
            className="input"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+8801XXXXXXXXX"
          />
        </div>

        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            id="livesAlone"
            checked={form.livesAlone}
            onChange={(e) => setForm({ ...form, livesAlone: e.target.checked })}
            className="w-4 h-4"
          />
          <label htmlFor="livesAlone" className="text-sm text-slate-700">
            Lives alone
          </label>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            id="medical"
            checked={form.hasMedicalCondition}
            onChange={(e) => setForm({ ...form, hasMedicalCondition: e.target.checked })}
            className="w-4 h-4"
          />
          <label htmlFor="medical" className="text-sm text-slate-700">
            Has medical condition / special needs
          </label>
        </div>

        <div>
          <label className="label">Notes (optional)</label>
          <textarea
            className="input"
            rows={3}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Anything important for responders to know..."
          />
        </div>

        <button type="submit" className="btn-primary w-full">Save Person</button>
      </form>
    </div>
  );
}
