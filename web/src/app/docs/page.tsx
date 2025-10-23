import Link from "next/link";

export const metadata = {
  title: "PdfDocumenty API Docs",
};

export default function DocsPage() {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-8 px-4 py-16 text-white">
      <div>
        <p className="text-sm uppercase tracking-wide text-cyan-300">API Reference</p>
        <h1 className="mt-2 text-4xl font-semibold">PdfDocumenty REST API Overview</h1>
        <p className="mt-3 text-white/70">
          The API is organized around REST. Use Clerk session cookies when calling from the dashboard
          or generate an API key for server-to-server automation.
        </p>
      </div>

      <section className="space-y-4 rounded-2xl border border-white/10 bg-slate-900/60 p-6 text-sm">
        <h2 className="text-2xl font-semibold text-white">Authentication</h2>
        <p>
          Supply the header <code className="rounded bg-slate-800 px-2 py-1">Authorization: Bearer &lt;api_key&gt;</code> with API keys generated from
          the dashboard. Keys are hashed at rest and can be revoked at any time.
        </p>
        <p>
          API keys inherit the user&apos;s plan and monthly quota. Requests beyond the allowance return
          <code className="ml-1 rounded bg-slate-800 px-2 py-1">402 Payment Required</code>.
        </p>
      </section>

      <section className="space-y-4 rounded-2xl border border-white/10 bg-slate-900/60 p-6 text-sm">
        <h2 className="text-2xl font-semibold text-white">Endpoints</h2>
        <ul className="list-disc space-y-2 pl-6 text-white/70">
          <li><code className="rounded bg-slate-800 px-2 py-1">POST /api/generate</code> – render a PDF from a template and JSON payload</li>
          <li><code className="rounded bg-slate-800 px-2 py-1">GET /api/templates</code> – list templates belonging to the authenticated user</li>
          <li><code className="rounded bg-slate-800 px-2 py-1">POST /api/templates</code> – create a new template</li>
          <li><code className="rounded bg-slate-800 px-2 py-1">DELETE /api/templates/:id</code> – remove a template</li>
          <li><code className="rounded bg-slate-800 px-2 py-1">GET /api/documents</code> – list the latest generated PDFs</li>
          <li><code className="rounded bg-slate-800 px-2 py-1">GET /api/api-keys</code> – list issued API keys</li>
        </ul>
      </section>

      <section className="space-y-4 rounded-2xl border border-white/10 bg-slate-900/60 p-6 text-sm">
        <h2 className="text-2xl font-semibold text-white">Rate limits</h2>
        <p>
          Requests are limited by plan quota (Freemium 10, Starter 100, Pro 1000 per calendar month).
          Add an external rate limiter (e.g., Upstash Redis) for per-minute throttling if needed.
        </p>
      </section>

      <div className="rounded-2xl border border-white/10 bg-slate-900/40 p-6 text-sm text-white/70">
        <p>
          Need more? Contact us at <Link href="mailto:founder@pdfdocumenty.com" className="text-cyan-300 hover:text-white">founder@pdfdocumenty.com</Link> or upgrade via the dashboard.
        </p>
      </div>
    </div>
  );
}
