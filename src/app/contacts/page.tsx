"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { v4 as uuidv4 } from "uuid";
import { getPersonById, getContactsByPerson, saveContact } from "@/lib/storage";
import { VulnerablePerson, TrustedContact } from "@/lib/types";

function ContactsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const personId = searchParams.get("personId");

  const [person, setPerson] = useState<VulnerablePerson | null>(null);
  const [contacts, setContacts] = useState<TrustedContact[]>([]);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    relation: "family" as "family" | "neighbor" | "volunteer",
  });

  useEffect(() => {
    if (!personId) return;
    const p = getPersonById(personId);
    if (p) {
      setPerson(p);
      setContacts(getContactsByPerson(personId));
    }
  }, [personId]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!personId) return;

    const contact: TrustedContact = {
      id: uuidv4(),
      personId,
      name: form.name.trim(),
      phone: form.phone.trim() || undefined,
      email: form.email.trim() || undefined,
      relation: form.relation,
      priority: form.relation === "family" ? 1 : form.relation === "neighbor" ? 2 : 3,
    };

    saveContact(contact);
    setContacts([...contacts, contact]);
    setForm({ name: "", phone: "", email: "", relation: "family" });
  };

  if (!personId || !person) {
    return (
      <div className="card text-center py-10">
        <p>No person selected.</p>
        <a href="/dashboard" className="btn-primary mt-4 inline-block">Back to Dashboard</a>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Trusted Contacts</h1>
        <p className="text-slate-600 text-sm">For {person.name}</p>
      </div>

      <form onSubmit={handleAdd} className="card space-y-4">
        <div>
          <label className="label">Name *</label>
          <input
            className="input"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>

        <div>
          <label className="label">Relation</label>
          <select
            className="input"
            value={form.relation}
            onChange={(e) => setForm({ ...form, relation: e.target.value as any })}
          >
            <option value="family">Family</option>
            <option value="neighbor">Neighbor</option>
            <option value="volunteer">Volunteer</option>
          </select>
        </div>

        <div>
          <label className="label">Phone</label>
          <input
            className="input"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
        </div>

        <div>
          <label className="label">Email</label>
          <input
            className="input"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>

        <button type="submit" className="btn-primary w-full">Add Contact</button>
      </form>

      <div className="space-y-3">
        <h2 className="font-semibold">Current Contacts</h2>
        {contacts.length === 0 ? (
          <p className="text-slate-500 text-sm">No contacts added yet.</p>
        ) : (
          contacts.map((c) => (
            <div key={c.id} className="card">
              <p className="font-medium">{c.name}</p>
              <p className="text-sm text-slate-500 capitalize">{c.relation}</p>
            </div>
          ))
        )}
      </div>

      <button onClick={() => router.push("/dashboard")} className="btn-secondary w-full">
        Back to Dashboard
      </button>
    </div>
  );
}

export default function ContactsPage() {
  return (
    <Suspense fallback={<div className="card text-center py-10">Loading...</div>}>
      <ContactsContent />
    </Suspense>
  );
}
