import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Quiet Check",
  description:
    "For the people who don't call for help. Winter emergency check-ins for vulnerable neighbors.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50">
        <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
          <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
            <a href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-white font-bold text-sm">
                QC
              </div>
              <span className="font-semibold text-lg text-slate-800">Quiet Check</span>
            </a>
            <nav className="flex gap-5 text-sm">
              <a href="/" className="text-slate-600 hover:text-primary-600">Home</a>
              <a href="/dashboard" className="text-slate-600 hover:text-primary-600">Dashboard</a>
              <a href="/profile" className="text-slate-600 hover:text-primary-600">Add Person</a>
            </nav>
          </div>
        </header>
        <main className="max-w-5xl mx-auto px-4 py-8">{children}</main>
        <footer className="border-t border-slate-200 mt-16 py-6 text-center text-sm text-slate-500">
          Quiet Check — Because silence can be an emergency
        </footer>
      </body>
    </html>
  );
}
