import Link from "next/link";
import { CheckCircle2, FileText, Rocket, Zap } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

const features = [
  {
    icon: <FileText className="size-6 text-cyan-300" />,
    title: "HTML Templates",
    description:
      "Upload or paste HTML with liquid-style placeholders and reuse them across every automation.",
  },
  {
    icon: <Zap className="size-6 text-cyan-300" />,
    title: "Fast PDF Engine",
    description:
      "Headless Chromium produces pixel-perfect PDFs in under five seconds with Polish language support.",
  },
  {
    icon: <Rocket className="size-6 text-cyan-300" />,
    title: "REST & Dashboard",
    description:
      "Generate PDFs from the dashboard or via API with secure keys and per-plan rate limits.",
  },
];

const pricing = [
  {
    name: "Freemium",
    price: "€0",
    description: "Experiment with templates and small automations.",
    limit: "10 PDFs / month",
  },
  {
    name: "Starter",
    price: "€19",
    description: "Perfect for prototyping and internal workflows.",
    limit: "100 PDFs / month",
  },
  {
    name: "Pro",
    price: "€79",
    description: "For production workloads and growing teams.",
    limit: "1 000 PDFs / month",
  },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-white">
      <SiteHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-white/5">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.25),_transparent_60%)]" />
          <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-20 text-center md:py-28">
            <span className="mx-auto inline-flex items-center gap-2 rounded-full border border-cyan-400/40 px-4 py-1 text-sm text-cyan-200">
              <CheckCircle2 className="size-4" />
              MVP v1.0 – Ready for Polish market
            </span>
            <h1 className="text-4xl font-semibold tracking-tight text-white md:text-6xl">
              Automate your PDF workflows with{" "}
              <span className="text-cyan-300">one API call</span>.
            </h1>
            <p className="mx-auto max-w-2xl text-lg text-white/70 md:text-xl">
              PdfDocumenty converts HTML templates and JSON data into branded
              PDFs. Manage templates, preview outputs, and monitor usage in a
              single dashboard.
            </p>
            <div className="flex flex-col items-center justify-center gap-4 md:flex-row">
              <Link
                href="/dashboard"
                className="rounded-lg bg-cyan-400 px-6 py-3 text-base font-semibold text-slate-900 transition hover:bg-cyan-300"
              >
                Launch the dashboard
              </Link>
              <Link
                href="#docs"
                className="rounded-lg border border-white/20 px-6 py-3 text-base font-semibold text-white/80 transition hover:border-cyan-400/60 hover:text-white"
              >
                Read the API docs
              </Link>
            </div>
            <div className="mx-auto w-full max-w-3xl rounded-2xl border border-white/10 bg-slate-900/60 p-6 text-left shadow-xl">
              <p className="text-sm font-semibold uppercase tracking-wide text-cyan-300">
                Example request
              </p>
              <pre className="mt-4 overflow-x-auto rounded-xl bg-slate-950 p-4 text-sm text-cyan-200">
                <code>{`POST /api/generate
{
  "template_id": "invoice_template",
  "data": {
    "company": "TechFlow Sp. z o.o.",
    "amount": "1999 PLN"
  }
}`}</code>
              </pre>
            </div>
          </div>
        </section>

        <section
          id="features"
          className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 py-20"
        >
          <div className="max-w-2xl">
            <h2 className="text-3xl font-semibold text-white md:text-4xl">
              All the essentials to ship PDFs fast.
            </h2>
            <p className="mt-4 text-base text-white/70">
              Build once and scale to thousands of documents with Supabase,
              Clerk, and reliable PDF rendering.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl border border-white/10 bg-slate-900/40 p-6 shadow-lg shadow-cyan-500/5"
              >
                <div className="mb-5 inline-flex rounded-full bg-cyan-500/10 p-3">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-white">
                  {feature.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-white/70">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section
          id="docs"
          className="border-y border-white/5 bg-slate-900/40 py-20 text-white/80"
        >
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 md:flex-row md:items-center">
            <div className="flex-1 space-y-5">
              <p className="text-sm font-semibold uppercase tracking-wide text-cyan-300">
                REST API
              </p>
              <h2 className="text-3xl font-semibold text-white md:text-4xl">
                Designed for automation specialists.
              </h2>
              <ul className="space-y-3 text-sm leading-relaxed">
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="mt-1 size-5 text-cyan-300" />
                  Secure API keys with per-plan rate limits.
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="mt-1 size-5 text-cyan-300" />
                  Store PDFs in Supabase Storage for 7 days with auto cleanup.
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="mt-1 size-5 text-cyan-300" />
                  Web dashboard to preview, re-run, and debug payloads.
                </li>
              </ul>
              <Link
                href="/docs"
                className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-300 transition hover:text-white"
              >
                View the API reference →
              </Link>
            </div>
            <div className="flex-1 rounded-2xl border border-white/10 bg-slate-950 p-6">
              <p className="text-sm font-semibold uppercase tracking-wide text-cyan-300">
                SDK snippet
              </p>
              <pre className="mt-4 overflow-x-auto rounded-xl bg-slate-900 p-4 text-xs text-cyan-100">
                <code>{`import fetch from "node-fetch";

const res = await fetch("https://api.pdfdocumenty.com/generate", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": "Bearer YOUR_API_KEY",
  },
  body: JSON.stringify({
    template_id: "invoice_template",
    data: { company: "TechFlow", amount: "1999 PLN" },
  }),
});

const { pdf_url } = await res.json();`}</code>
              </pre>
            </div>
          </div>
        </section>

        <section
          id="pricing"
          className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 py-20"
        >
          <div className="max-w-2xl">
            <h2 className="text-3xl font-semibold text-white md:text-4xl">
              Pick the plan that fits your volume.
            </h2>
            <p className="mt-4 text-base text-white/70">
              Upgrade in seconds inside the dashboard. Clerk handles billing,
              taxes, and seat management.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {pricing.map((tier) => (
              <div
                key={tier.name}
                className="rounded-2xl border border-white/10 bg-slate-900/40 p-8 transition hover:border-cyan-400/50 hover:shadow-lg hover:shadow-cyan-500/10"
              >
                <p className="text-sm font-semibold uppercase tracking-wide text-cyan-200">
                  {tier.name}
                </p>
                <p className="mt-4 flex items-baseline gap-2 text-4xl font-semibold text-white">
                  {tier.price}
                  <span className="text-base font-normal text-white/50">
                    / month
                  </span>
                </p>
                <p className="mt-4 text-sm text-white/70">{tier.description}</p>
                <p className="mt-2 text-sm font-semibold text-cyan-200">
                  {tier.limit}
                </p>
                <Link
                  href="/dashboard"
                  className="mt-6 inline-flex rounded-md border border-cyan-400/60 px-4 py-2 text-sm font-semibold text-cyan-200 transition hover:border-cyan-300 hover:text-white"
                >
                  Get started
                </Link>
              </div>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
