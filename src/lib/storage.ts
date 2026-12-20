import { VulnerablePerson, TrustedContact, CheckIn } from "./types";

const PERSONS_KEY = "qc_persons";
const CONTACTS_KEY = "qc_contacts";
const CHECKINS_KEY = "qc_checkins";

function load<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function save<T>(key: string, data: T[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error("Quiet Check could not save browser data.", error);
    throw new Error("Your browser could not save this change. Check available storage space.");
  }
}

export function getPersons(): VulnerablePerson[] {
  return load<VulnerablePerson>(PERSONS_KEY);
}

export function savePerson(person: VulnerablePerson) {
  const all = getPersons();
  const idx = all.findIndex((p) => p.id === person.id);
  if (idx >= 0) all[idx] = person;
  else all.push(person);
  save(PERSONS_KEY, all);
}

export function deletePerson(personId: string) {
  save(PERSONS_KEY, getPersons().filter((p) => p.id !== personId));
  save(CONTACTS_KEY, getContacts().filter((c) => c.personId !== personId));
  save(CHECKINS_KEY, getCheckIns().filter((c) => c.personId !== personId));
}

export function getPersonById(id: string): VulnerablePerson | undefined {
  return getPersons().find((p) => p.id === id);
}

export function getContacts(): TrustedContact[] {
  return load<TrustedContact>(CONTACTS_KEY);
}

export function getContactsByPerson(personId: string): TrustedContact[] {
  return getContacts().filter((c) => c.personId === personId)
    .sort((a, b) => a.priority - b.priority);
}

export function saveContact(contact: TrustedContact) {
  const all = getContacts();
  const idx = all.findIndex((c) => c.id === contact.id);
  if (idx >= 0) all[idx] = contact;
  else all.push(contact);
  save(CONTACTS_KEY, all);
}

export function deleteContact(contactId: string) {
  save(CONTACTS_KEY, getContacts().filter((c) => c.id !== contactId));
}

export function getCheckIns(): CheckIn[] {
  return load<CheckIn>(CHECKINS_KEY);
}

export function getCheckInsByPerson(personId: string): CheckIn[] {
  return getCheckIns()
    .filter((c) => c.personId === personId)
    .sort((a, b) => new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime());
}

export function getCheckInById(checkInId: string): CheckIn | undefined {
  return getCheckIns().find((c) => c.id === checkInId);
}

export function saveCheckIn(checkIn: CheckIn) {
  const all = getCheckIns();
  const idx = all.findIndex((c) => c.id === checkIn.id);
  if (idx >= 0) all[idx] = checkIn;
  else all.push(checkIn);
  save(CHECKINS_KEY, all);
}
