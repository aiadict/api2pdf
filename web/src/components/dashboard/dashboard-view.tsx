"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Download,
  KeyRound,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import { getPlanById } from "@/lib/plans";

type Template = {
  id: string;
  name: string;
  html: string;
  created_at: string;
};

type Document = {
  id: string;
  template_id: string;
  pdf_url: string;
  created_at: string;
  size_bytes: number | null;
  data: Record<string, unknown>;
};

type ApiKey = {
  id: string;
  name: string | null;
  created_at: string;
  last_used_at: string | null;
};

type Plan = {
  label: string;
  monthlyLimit: number;
  amount: number;
};

type Props = {
  userName: string;
  planId: string;
};

type DashboardState = {
  templates: Template[];
  documents: Document[];
  apiKeys: ApiKey[];
  usage: number;
  plan: Plan;
};

export function DashboardView({ userName, planId }: Props) {
  const initialPlan = getPlanById(planId);
  const [state, setState] = useState<DashboardState>({
    templates: [],
    documents: [],
    apiKeys: [],
    usage: 0,
    plan: initialPlan,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCreatingTemplate, setIsCreatingTemplate] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isCreatingKey, setIsCreatingKey] = useState(false);
  const [newKeySecret, setNewKeySecret] = useState<string | null>(null);

  useEffect(() => {
    async function loadDashboard() {
      try {
        setLoading(true);
        const [templatesRes, documentsRes, usageRes, keysRes] =
          await Promise.all([
            fetch("/api/templates"),
            fetch("/api/documents"),
            fetch("/api/usage"),
            fetch("/api/api-keys"),
          ]);

        if (!templatesRes.ok) {
          throw new Error("Failed to load templates");
        }
        if (!documentsRes.ok) {
          throw new Error("Failed to load documents");
        }
        if (!usageRes.ok) {
          throw new Error("Failed to load usage");
        }
        if (!keysRes.ok) {
          throw new Error("Failed to load API keys");
        }

        const [templates, documents, usage, keys] = await Promise.all([
          templatesRes.json(),
          documentsRes.json(),
          usageRes.json(),
          keysRes.json(),
        ]);

        setState({
          templates: templates.templates ?? [],
          documents: documents.documents ?? [],
          usage: usage.usage ?? 0,
          plan: usage.plan ?? initialPlan,
          apiKeys: keys.keys ?? [],
        });
        setError(null);
      } catch (err) {
        console.error(err);
        setError(
          err instanceof Error ? err.message : "Failed to load dashboard data",
        );
      } finally {
        setLoading(false);
      }
    }

    void loadDashboard();
  }, [initialPlan]);

  const usagePercentage = useMemo(() => {
    if (!state.plan.monthlyLimit) return 0;
    return Math.min(
      100,
      Math.round((state.usage / state.plan.monthlyLimit) * 100),
    );
  }, [state.plan.monthlyLimit, state.usage]);

  async function handleCreateTemplate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = (formData.get("name") as string)?.trim();
    const html = (formData.get("html") as string)?.trim();

    if (!name || !html) {
      setError("Template name and HTML are required.");
      return;
    }

    try {
      setIsCreatingTemplate(true);
      const response = await fetch("/api/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, html }),
      });

      if (!response.ok) {
        throw new Error("Failed to create template");
      }

      const data = await response.json();
      setState((prev) => ({
        ...prev,
        templates: [data.template, ...prev.templates],
      }));
      event.currentTarget.reset();
      setError(null);
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error ? err.message : "Failed to create template",
      );
    } finally {
      setIsCreatingTemplate(false);
    }
  }

  async function handleDeleteTemplate(id: string) {
    const confirmDelete = confirm(
      "Delete this template? This cannot be undone.",
    );
    if (!confirmDelete) return;

    try {
      const response = await fetch(`/api/templates/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        throw new Error("Failed to delete template");
      }
      setState((prev) => ({
        ...prev,
        templates: prev.templates.filter((template) => template.id !== id),
      }));
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error ? err.message : "Failed to delete template",
      );
    }
  }

  async function handleGeneratePdf(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const templateId = formData.get("templateId") as string;
    const rawJson = (formData.get("payload") as string) ?? "{}";

    let parsedJson: Record<string, unknown>;
    try {
      parsedJson = JSON.parse(rawJson);
    } catch {
      setError("JSON payload is invalid.");
      return;
    }

    try {
      setIsGenerating(true);
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          template_id: templateId,
          data: parsedJson,
        }),
      });

      const body = await response.json();
      if (!response.ok) {
        throw new Error(body.error ?? "Failed to generate PDF");
      }

      setState((prev) => ({
        ...prev,
        documents: [body.document, ...prev.documents].slice(0, 10),
        usage: body.usage ?? prev.usage + 1,
      }));
      setError(null);
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error ? err.message : "Failed to generate document",
      );
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleCreateApiKey(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = (formData.get("keyName") as string)?.trim();

    try {
      setIsCreatingKey(true);
      setNewKeySecret(null);
      const response = await fetch("/api/api-keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });

      const body = await response.json();
      if (!response.ok) {
        throw new Error(body.error ?? "Failed to create API key");
      }
      setState((prev) => ({
        ...prev,
        apiKeys: [body.key, ...prev.apiKeys],
      }));
      setNewKeySecret(body.secret);
      event.currentTarget.reset();
      setError(null);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Failed to create API key");
    } finally {
      setIsCreatingKey(false);
    }
  }

  async function handleRevokeApiKey(id: string) {
    const confirmRevoke = confirm("Revoke this API key? This cannot be undone.");
    if (!confirmRevoke) return;

    try {
      const response = await fetch(`/api/api-keys/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        throw new Error("Failed to revoke API key");
      }
      setState((prev) => ({
        ...prev,
        apiKeys: prev.apiKeys.filter((key) => key.id !== id),
      }));
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error ? err.message : "Failed to revoke API key",
      );
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-12">
        <header className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="text-sm text-white/60">Welcome back,</p>
            <h1 className="text-3xl font-semibold text-white md:text-4xl">
              {userName || "Creator"}
            </h1>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-4 text-sm">
            <p className="font-semibold text-white/80">
              Current plan: {state.plan.label}
            </p>
            <p className="mt-1 text-white/60">
              Usage: {state.usage} / {state.plan.monthlyLimit} PDFs this month
            </p>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-cyan-400 transition-all"
                style={{ width: `${usagePercentage}%` }}
              />
            </div>
          </div>
        </header>

        {loading ? (
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-900/40 p-6">
            <Loader2 className="size-6 animate-spin text-cyan-300" />
            <p className="text-sm text-white/70">Loading dashboard...</p>
          </div>
        ) : null}

        {error ? (
          <div className="flex items-start gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
            <AlertCircle className="mt-0.5 size-5" />
            <div>
              <p className="font-semibold">Something went wrong</p>
              <p>{error}</p>
            </div>
          </div>
        ) : null}

        <section className="grid gap-6 md:grid-cols-[2fr_1fr]">
          <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-white">
                Templates ({state.templates.length})
              </h2>
            </div>
            <form
              onSubmit={handleCreateTemplate}
              className="mt-6 space-y-4 rounded-xl border border-white/10 bg-slate-950/60 p-4"
            >
              <div>
                <label
                  htmlFor="template-name"
                  className="block text-xs font-semibold uppercase tracking-wide text-white/60"
                >
                  Template name
                </label>
                <input
                  id="template-name"
                  name="name"
                  placeholder="Invoice PL"
                  className="mt-2 w-full rounded-md border border-white/10 bg-slate-900 px-3 py-2 text-sm text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/30"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="template-html"
                  className="block text-xs font-semibold uppercase tracking-wide text-white/60"
                >
                  HTML content
                </label>
                <textarea
                  id="template-html"
                  name="html"
                  placeholder="<html><body><h1>{{company}}</h1></body></html>"
                  rows={8}
                  className="mt-2 w-full rounded-md border border-white/10 bg-slate-900 px-3 py-2 text-sm text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/30"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={isCreatingTemplate}
                className="inline-flex items-center gap-2 rounded-md bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-75"
              >
                {isCreatingTemplate ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Plus className="size-4" />
                    Save template
                  </>
                )}
              </button>
            </form>

            <ul className="mt-6 space-y-3">
              {state.templates.map((template) => (
                <li
                  key={template.id}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-950/40 p-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {template.name}
                    </p>
                    <p className="mt-1 text-xs text-white/40">
                      Updated {new Date(template.created_at).toLocaleString()}
                    </p>
                  </div>
                  <button
                    onClick={() => void handleDeleteTemplate(template.id)}
                    className="rounded-md border border-white/10 p-2 text-white/60 transition hover:border-red-500/40 hover:text-red-400"
                    title="Delete template"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </li>
              ))}
              {state.templates.length === 0 ? (
                <li className="rounded-xl border border-dashed border-white/10 bg-slate-900/60 p-6 text-center text-sm text-white/60">
                  No templates yet. Create your first template above.
                </li>
              ) : null}
            </ul>
          </div>

          <div className="flex flex-col gap-6">
            <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-6">
              <h2 className="text-xl font-semibold text-white">
                Generate PDF
              </h2>
              <p className="mt-1 text-xs text-white/50">
                Select a template and test payload before calling the API.
              </p>
              <form onSubmit={handleGeneratePdf} className="mt-4 space-y-3">
                <label className="block text-xs font-semibold uppercase tracking-wide text-white/60">
                  Template
                  <select
                    name="templateId"
                    className="mt-2 w-full rounded-md border border-white/10 bg-slate-900 px-3 py-2 text-sm text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/30"
                    required
                  >
                    <option value="">Select template</option>
                    {state.templates.map((template) => (
                      <option key={template.id} value={template.id}>
                        {template.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-xs font-semibold uppercase tracking-wide text-white/60">
                  JSON payload
                  <textarea
                    name="payload"
                    rows={6}
                    defaultValue={`{
  "company": "TechFlow Sp. z o.o.",
  "amount": "1999 PLN",
  "issued_at": "${new Date().toISOString().slice(0, 10)}"
}`}
                    className="mt-2 w-full rounded-md border border-white/10 bg-slate-900 px-3 py-2 font-mono text-xs text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/30"
                  />
                </label>
                <button
                  type="submit"
                  disabled={isGenerating}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-75"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Download className="size-4" />
                      Generate PDF
                    </>
                  )}
                </button>
              </form>
            </div>

            <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-6">
              <h2 className="text-xl font-semibold text-white">API Keys</h2>
              <p className="mt-1 text-xs text-white/50">
                Use API keys to call PdfDocumenty without a user session.
              </p>
              <form
                onSubmit={handleCreateApiKey}
                className="mt-4 flex flex-col gap-3"
              >
                <input
                  name="keyName"
                  placeholder="Production key"
                  className="rounded-md border border-white/10 bg-slate-900 px-3 py-2 text-sm text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/30"
                />
                <button
                  type="submit"
                  disabled={isCreatingKey}
                  className="inline-flex items-center justify-center gap-2 rounded-md border border-cyan-400/50 px-4 py-2 text-sm font-semibold text-cyan-200 transition hover:border-cyan-300 hover:text-white disabled:cursor-not-allowed disabled:opacity-75"
                >
                  {isCreatingKey ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <KeyRound className="size-4" />
                      Create API key
                    </>
                  )}
                </button>
              </form>
              {newKeySecret ? (
                <div className="mt-4 rounded-xl border border-cyan-400/40 bg-cyan-500/10 p-4 text-xs text-cyan-100">
                  <p className="font-semibold">New API key</p>
                  <p className="mt-2 break-all font-mono">{newKeySecret}</p>
                  <p className="mt-2 text-[11px] uppercase text-cyan-200/70">
                    Copy and store securely. This secret will not be shown again.
                  </p>
                </div>
              ) : null}
              <ul className="mt-4 space-y-3 text-xs text-white/60">
                {state.apiKeys.map((apiKey) => (
                  <li
                    key={apiKey.id}
                    className="flex items-center justify-between rounded-lg border border-white/10 bg-slate-950/40 p-3"
                  >
                    <div>
                      <p className="font-semibold text-white">
                        {apiKey.name ?? "Untitled key"}
                      </p>
                      <p className="mt-1">
                        Created {new Date(apiKey.created_at).toLocaleString()}
                      </p>
                      {apiKey.last_used_at ? (
                        <p className="mt-1">
                          Last used {new Date(apiKey.last_used_at).toLocaleString()}
                        </p>
                      ) : (
                        <p className="mt-1 text-white/40">Never used</p>
                      )}
                    </div>
                    <button
                      onClick={() => void handleRevokeApiKey(apiKey.id)}
                      className="rounded-md border border-white/10 p-2 text-white/60 transition hover:border-red-500/40 hover:text-red-400"
                      title="Revoke API key"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </li>
                ))}
                {state.apiKeys.length === 0 ? (
                  <li className="rounded-lg border border-dashed border-white/10 bg-slate-900/40 p-4 text-center text-white/50">
                    No API keys yet. Generate one above.
                  </li>
                ) : null}
              </ul>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-6">
          <h2 className="text-xl font-semibold text-white">
            Recent PDF documents
          </h2>
          <p className="mt-1 text-xs text-white/50">
            Latest 10 documents stay available for 7 days.
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full divide-y divide-white/10 text-sm">
              <thead className="text-xs uppercase tracking-wide text-white/60">
                <tr>
                  <th className="px-3 py-2 text-left">Template</th>
                  <th className="px-3 py-2 text-left">Generated</th>
                  <th className="px-3 py-2 text-left">Size</th>
                  <th className="px-3 py-2 text-left">Download</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-white/70">
                {state.documents.map((doc) => (
                  <tr key={doc.id}>
                    <td className="px-3 py-3 font-mono text-xs text-white/80">
                      {doc.template_id}
                    </td>
                    <td className="px-3 py-3 text-xs">
                      {new Date(doc.created_at).toLocaleString()}
                    </td>
                    <td className="px-3 py-3 text-xs">
                      {doc.size_bytes
                        ? `${Math.round(doc.size_bytes / 1024)} KB`
                        : "–"}
                    </td>
                    <td className="px-3 py-3 text-xs">
                      <Link
                        href={doc.pdf_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-cyan-300 transition hover:text-white"
                      >
                        <Download className="size-4" />
                        Open
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {state.documents.length === 0 ? (
              <p className="py-6 text-center text-sm text-white/60">
                Generate a PDF to see it listed here.
              </p>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}
