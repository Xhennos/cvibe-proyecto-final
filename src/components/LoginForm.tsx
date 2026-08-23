"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const response = await fetch("/api/auth/request-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo enviar el enlace.");
      setMessage(data.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo enviar el enlace.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col px-6 py-8">
      <Link href="/" className="inline-flex min-h-11 items-center text-[11px] font-semibold uppercase tracking-widest hover:text-[#b0000a] focus-visible:outline-2 focus-visible:outline-[#e30613]">
        CVibe
      </Link>
      <section className="my-auto border-t-2 border-black pt-8 dark:border-[#737373]">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[#b0000a] dark:text-[#ff3b30]">Tu perfil</p>
        <h1 className="mt-4 text-4xl font-bold leading-none tracking-tighter">Recupera tu CV y tus créditos.</h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
          Te enviaremos un enlace de acceso. No necesitas contraseña.
        </p>
        <form onSubmit={submit} className="mt-8 flex flex-col gap-3">
          <label htmlFor="email" className="text-[11px] font-semibold uppercase tracking-widest">Email</label>
          <input id="email" type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="tu@email.com" className="min-h-11 border border-black bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-black dark:border-[#737373] dark:bg-[#111111] dark:focus:ring-[#f5f5f5]" />
          <button type="submit" disabled={loading} className="mt-2 min-h-11 bg-black px-5 py-3 text-sm font-semibold uppercase tracking-widest text-white transition-colors hover:bg-[#e30613] focus-visible:outline-2 focus-visible:outline-[#e30613] disabled:opacity-30 dark:bg-[#f5f5f5] dark:text-[#0a0a0a]">
            {loading ? "Enviando…" : "Enviar enlace →"}
          </button>
        </form>
        {message && <p role="status" className="mt-4 text-sm text-neutral-600 dark:text-neutral-400">{message}</p>}
        {error && <p role="alert" className="mt-4 text-sm font-medium text-[#b0000a] dark:text-[#ff3b30]">{error}</p>}
      </section>
    </main>
  );
}
