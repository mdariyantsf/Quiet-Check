import Link from "next/link";

export default function HomePage() {
  return <div className="space-y-10">
    <section className="text-center py-10">
      <p className="text-sm font-semibold text-primary-600 uppercase tracking-wide mb-3">Winter check-in support prototype</p>
      <h1 className="text-4xl font-bold text-slate-900 mb-4">Quiet Check</h1>
      <p className="text-xl text-slate-700 max-w-2xl mx-auto font-medium">Most emergency apps wait for someone to call for help.</p>
      <p className="text-lg text-slate-600 max-w-2xl mx-auto mt-2">We designed this prototype around people who may not reach out — including older adults and people who are isolated during severe winter weather.</p>
      <div className="mt-8 flex justify-center gap-4"><Link href="/dashboard" className="btn-primary">Open Dashboard</Link><Link href="/profile" className="btn-secondary">Add Demo Profile</Link></div>
    </section>

    <section className="card bg-slate-900 text-white border-0">
      <h2 className="text-xl font-semibold mb-3">The problem nobody talks about</h2>
      <p className="text-slate-300 leading-relaxed">During severe winter weather, some vulnerable people may not reach out when they need support. If a check-in is missed, that change can go unnoticed. Quiet Check explores how a structured check-in record and a transparent set of risk factors could help a person coordinating support decide what to review next.</p>
    </section>

    <section className="grid md:grid-cols-3 gap-6">
      <div className="card"><h3 className="font-semibold text-lg mb-2">Our own Risk Engine</h3><p className="text-slate-600 text-sm">A transparent rule-based score uses profile details, manually selected weather severity, recorded reply text and previous missed check-ins.</p></div>
      <div className="card"><h3 className="font-semibold text-lg mb-2">Silence is a signal</h3><p className="text-slate-600 text-sm">Operators can record a missed check-in and see how that changes the experimental priority score. The prototype does not detect silence by itself.</p></div>
      <div className="card"><h3 className="font-semibold text-lg mb-2">Right people, right time</h3><p className="text-slate-600 text-sm">The dashboard displays a suggested follow-up priority and the saved trusted contacts. It does not automatically contact anyone.</p></div>
    </section>

    <section className="card bg-primary-50 border-primary-100">
      <h2 className="text-xl font-semibold mb-3">How the prototype works</h2>
      <ol className="list-decimal list-inside space-y-2 text-slate-700">
        <li>Create a fictional demo profile and add trusted contacts.</li>
        <li>Create a check-in record and select weather severity manually.</li>
        <li>Enter a reply manually, or record that no reply was received.</li>
        <li>Review the rule-based score and the factors behind it.</li>
        <li>Use the dashboard to review overdue or higher-priority records.</li>
      </ol>
    </section>
    <section className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
      <strong>Important:</strong> Quiet Check is an experimental demonstration, not an emergency service or validated medical tool. It has no live weather feed, external messaging, automatic notifications, authentication or shared server database. Use fictional information only. In a real emergency, contact local emergency services and trusted support people directly.
    </section>
  </div>;
}
