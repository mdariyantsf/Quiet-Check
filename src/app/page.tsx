export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="text-center py-10">
        <p className="text-sm font-semibold text-primary-600 uppercase tracking-wide mb-3">
          Winter Emergency Services
        </p>
        <h1 className="text-4xl font-bold text-slate-900 mb-4">
          Quiet Check
        </h1>
        <p className="text-xl text-slate-700 max-w-2xl mx-auto font-medium">
          Most emergency apps wait for someone to call for help.
        </p>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto mt-2">
          We built this for the people who <span className="font-semibold text-slate-900">never call</span> —
          the elderly, the isolated, the ones who stay silent during a winter storm.
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <a href="/dashboard" className="btn-primary">Go to Dashboard</a>
          <a href="/profile" className="btn-secondary">Add a Person</a>
        </div>
      </section>

      <section className="card bg-slate-900 text-white border-0">
        <h2 className="text-xl font-semibold mb-3">The problem nobody talks about</h2>
        <p className="text-slate-300 leading-relaxed">
          During severe winter weather, some of the most vulnerable people do not reach out.
          They feel cold, weak, or confused — and stay quiet. By the time someone notices,
          it can be too late. Quiet Check actively checks in, scores the risk, and alerts
          the right people when silence becomes dangerous.
        </p>
      </section>

      <section className="grid md:grid-cols-3 gap-6">
        <div className="card">
          <h3 className="font-semibold text-lg mb-2">Our own Risk Engine</h3>
          <p className="text-slate-600 text-sm">
            Age, living alone, medical needs, weather severity, reply content, and
            how long they have been silent — scored by our logic, not a generic chatbot.
          </p>
        </div>
        <div className="card">
          <h3 className="font-semibold text-lg mb-2">Silence is a signal</h3>
          <p className="text-slate-600 text-sm">
            No reply is treated as important data. The system raises urgency when
            someone who usually responds goes quiet during harsh weather.
          </p>
        </div>
        <div className="card">
          <h3 className="font-semibold text-lg mb-2">Right people, right time</h3>
          <p className="text-slate-600 text-sm">
            Family first. Then neighbors. Then wider trusted circle —
            depending on how critical the risk score becomes.
          </p>
        </div>
      </section>

      <section className="card bg-primary-50 border-primary-100">
        <h2 className="text-xl font-semibold mb-3">How a check-in works</h2>
        <ol className="list-decimal list-inside space-y-2 text-slate-700">
          <li>Add a vulnerable person and their trusted contacts.</li>
          <li>When winter weather turns severe, send a gentle check-in.</li>
          <li>They reply in their own words — or they don&apos;t.</li>
          <li>The risk engine scores the situation and explains why.</li>
          <li>If the risk is high, the right people are alerted.</li>
        </ol>
      </section>
    </div>
  );
}
