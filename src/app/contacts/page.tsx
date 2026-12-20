"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { v4 as uuidv4 } from "uuid";
import { getPersonById, getContactsByPerson, saveContact, deleteContact } from "@/lib/storage";
import { VulnerablePerson, TrustedContact } from "@/lib/types";

function ContactsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const personId = searchParams.get("personId");
  const [person, setPerson] = useState<VulnerablePerson | null>(null);
  const [contacts, setContacts] = useState<TrustedContact[]>([]);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", phone: "", email: "", relation: "family" as "family" | "neighbor" | "volunteer" });

  useEffect(() => {
    if (!personId) return;
    const found = getPersonById(personId);
    if (found) {
      setPerson(found);
      setContacts(getContactsByPerson(personId));
    }
  }, [personId]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!personId || !form.name.trim()) return;
    setError("");
    const contact: TrustedContact = {
      id: uuidv4(), personId, name: form.name.trim(),
      phone: form.phone.trim() || undefined, email: form.email.trim() || undefined,
      relation: form.relation,
      priority: form.relation === "family" ? 1 : form.relation === "neighbor" ? 2 : 3,
    };
    try {
      saveContact(contact);
      setContacts(getContactsByPerson(personId));
      setForm({ name: "", phone: "", email: "", relation: "family" });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save contact.");
    }
  };

  const handleDelete = (contact: TrustedContact) => {
    if (!window.confirm(`Remove ${contact.name} from this person's trusted contacts?`)) return;
    deleteContact(contact.id);
    if (personId) setContacts(getContactsByPerson(personId));
  };

  if (!personId || !person) return <div className="card text-center py-10">
    <p>Person not found in this browser.</p>
    <a href="/dashboard" className="btn-primary mt-4 inline-block">Back to Dashboard</a>
  </div>;

  return <div className="max-w-xl mx-auto space-y-6">
    <div>
      <h1 className="text-2xl font-bold">Trusted Contacts</h1>
      <p className="text-slate-600 text-sm">For {person.name}</p>
      <p className="text-xs text-slate-500 mt-1">Contact details are stored only in this browser. No messages are sent.</p>
    </div>
    {error && <p role="alert" className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-800">{error}</p>}
    <form onSubmit={handleAdd} className="card space-y-4">
      <div><label className="label">Name *</label><input className="input" required maxLength={100} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
      <div><label className="label">Relation</label><select className="input" value={form.relation} onChange={(e) => setForm({ ...form, relation: e.target.value as "family" | "neighbor" | "volunteer" })}>
        <option value="family">Family</option><option value="neighbor">Neighbor</option><option value="volunteer">Volunteer</option>
      </select></div>
      <div><label className="label">Phone (optional)</label><input className="input" type="tel" maxLength={30} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
      <div><label className="label">Email (optional)</label><input className="input" type="email" maxLength={254} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
      <button type="submit" className="btn-primary w-full">Add Contact</button>
    </form>
    <section className="space-y-3">
      <h2 className="font-semibold">Current Contacts</h2>
      {contacts.length === 0 ? <p className="text-slate-500 text-sm">No contacts added yet.</p> : contacts.map((contact) => <div key={contact.id} className="card flex items-center justify-between gap-3">
        <div><p className="font-medium">{contact.name}</p><p className="text-sm text-slate-500 capitalize">{contact.relation}</p>
          {contact.phone && <p className="text-xs text-slate-500">{contact.phone}</p>}
          {contact.email && <p className="text-xs text-slate-500">{contact.email}</p>}
        </div>
        <button onClick={() => handleDelete(contact)} className="btn-secondary text-sm">Remove</button>
      </div>)}
    </section>
    <button onClick={() => router.push("/dashboard")} className="btn-secondary w-full">Back to Dashboard</button>
  </div>;
}

export default function ContactsPage() {
  return <Suspense fallback={<div className="card text-center py-10">Loading...</div>}><ContactsContent /></Suspense>;
}
