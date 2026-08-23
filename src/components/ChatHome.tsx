"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { AtsResponse, ScanResponse } from "@/lib/types";
import { FREE_LIMIT } from "@/lib/usage";
import { CREDITS_PER_PURCHASE } from "@/lib/credits";
import { CHAT_FREE_PER_HOUR } from "@/lib/chat";
import type { ChatMessage } from "@/lib/prompt";
import type { OfertaRow } from "@/lib/matchTypes";
import { useKanban } from "@/hooks/useKanban";
import AtsScore from "@/components/AtsScore";
import ChangelogTable from "@/components/ChangelogTable";
import SkillGaps from "@/components/SkillGaps";
import CvPreview from "@/components/CvPreview";
import PdfButton from "@/components/PdfButton";
import CoverLetterButton from "@/components/CoverLetterButton";
import ScanResult from "@/components/ScanResult";
import CvUploadButton from "@/components/CvUploadButton";
import HomeSeo from "@/components/HomeSeo";

type UsageData = {
  remaining: number;
  paidCredits: number;
  subscribed: boolean;
  pdf_unlocked: boolean;
  cover_letter_unlocked: boolean;
  purchasable: boolean;
};

type OptimizeResult = AtsResponse & {
  remaining?: number;
  pdf_allowed?: boolean;
  cover_letter_available?: boolean;
};

type IntentId = "match" | "optimize" | "scan" | "load_cv" | "load_job" | "example" | "plans" | "ask";

type ChatOption = {
  id: string;
  label: string;
  intent?: IntentId | "menu";
  href?: string;
  primary?: boolean;
};

type ResultBundle =
  | { type: "optimize"; data: OptimizeResult }
  | { type: "scan"; data: ScanResponse }
  | { type: "match"; data: OfertaRow[] };

type ChatMsg = {
  id: string;
  role: "user" | "bot";
  kind: "text" | "options" | "cv_input" | "job_input" | "result";
  text?: string;
  options?: ChatOption[];
  result?: ResultBundle;
};

const SAMPLE_CV = [
  "ANA GÓMEZ",
  "Desarrolladora de software · Panamá, Panamá",
  "ana.gomez@example.com · +507 6000 0000",
  "",
  "Experiencia",
  "Desarrolladora Frontend — TechCorp Panamá (2022–presente)",
  "- Desarrollo de interfaces con React y TypeScript para apps web.",
  "- Coordiné el rediseño de 3 módulos que usaban 40.000 usuarios.",
  "- Integración de APIs REST con Node.js.",
  "Desarrolladora Junior — Startup Local (2020–2022)",
  "- Mantenimiento de sitios en HTML, CSS y JavaScript.",
  "- Colaboré en migraciones de bases de datos.",
  "",
  "Educación",
  "Ingeniería en Sistemas — Universidad de Panamá (2016–2020)",
  "",
  "Habilidades",
  "JavaScript, TypeScript, React, Node.js, Git, SQL básico",
].join("\n");

const SAMPLE_JOB = [
  "DESARROLLADOR/A FRONTEND",
  "Empresa líder en tecnología · Ciudad de Panamá · Tiempo completo",
  "Buscamos un(a) Desarrollador(a) Frontend con experiencia en React y TypeScript para",
  "construir experiencias web de alto rendimiento. Trabajarás con equipos ágiles, APIs",
  "REST y sistemas de diseño.",
  "",
  "Requisitos:",
  "- 3+ años con React y TypeScript.",
  "- Experiencia con Node.js y consumo de APIs REST.",
  "- Conocimientos de Git y trabajo en equipo ágil (Scrum).",
  "- Inglés intermedio (deseable).",
  "",
  "Beneficios: seguro de salud, modalidad híbrida y crecimiento profesional.",
].join("\n");

let idCounter = 0;
function nextId(): string {
  idCounter += 1;
  return `msg-${Date.now()}-${idCounter}`;
}

function primaryOptions(): ChatOption[] {
  return [
    { id: "p1", label: "Cargar mi CV", intent: "load_cv", primary: true },
    { id: "p2", label: "Probar un ejemplo", intent: "example" },
    { id: "p3", label: "Ver más opciones", intent: "menu" },
  ];
}

function menuOptions(): ChatOption[] {
  return [
    { id: "m1", label: "Buscar ofertas afines", intent: "match" },
    { id: "m2", label: "Optimizar mi CV", intent: "optimize" },
    { id: "m3", label: "Analizar mi CV", intent: "scan" },
    { id: "m4", label: "Cargar mi CV", intent: "load_cv" },
    { id: "m5", label: "Cargar una oferta", intent: "load_job" },
    { id: "m6", label: "Probar un ejemplo", intent: "example" },
    { id: "m7", label: "Ver uso y planes", intent: "plans" },
    { id: "m8", label: "Preguntar", intent: "ask" },
  ];
}

function intentLabel(intent: IntentId): string {
  const found = menuOptions().find((o) => o.intent === intent);
  return found ? found.label : "Elegir opción";
}

export default function ChatHome({
  initialJobText,
  purchased,
  product,
  canceled,
}: {
  initialJobText: string;
  purchased?: boolean;
  product?: string;
  canceled?: boolean;
}) {
  const reduce = useReducedMotion();
  const kanban = useKanban();

  const [cvText, setCvText] = useState("");
  const [jobText, setJobText] = useState(initialJobText);
  const [usage, setUsage] = useState<UsageData | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [typing, setTyping] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [pendingAsk, setPendingAsk] = useState<"cv" | "job" | null>(null);
  const [pendingAfter, setPendingAfter] = useState<IntentId | null>(null);
  const [chatRemaining, setChatRemaining] = useState(CHAT_FREE_PER_HOUR);
  const [input, setInput] = useState("");
  const [tracked, setTracked] = useState<Set<string>>(new Set());
  const [flash, setFlash] = useState<string | null>(
    purchased
      ? product === "subscription"
        ? "Suscripción activada. Optimizaciones ilimitadas."
        : product === "premium"
          ? "Premium activado. Créditos + carta de presentación desbloqueados."
          : `Compra exitosa: ${CREDITS_PER_PURCHASE} créditos añadidos.`
      : canceled
        ? "Pago cancelado."
        : null
  );

  const threadRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    refreshUsage();
    restorePending();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!flash) return;
    const t = window.setTimeout(() => setFlash(null), 10000);
    return () => window.clearTimeout(t);
  }, [flash]);

  useEffect(() => {
    const el = threadRef.current;
    if (!el) return;
    const last = messages[messages.length - 1];
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    if (!nearBottom && last?.role !== "user") return;
    el.scrollTo({ top: el.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  }, [messages, typing, busy, reduce]);

  function refreshUsage() {
    fetch("/api/usage")
      .then((r) => r.json())
      .then((d: Partial<UsageData>) => {
        setUsage({
          remaining: d.remaining ?? 0,
          paidCredits: d.paidCredits ?? 0,
          subscribed: d.subscribed ?? false,
          pdf_unlocked: d.pdf_unlocked ?? false,
          cover_letter_unlocked: d.cover_letter_unlocked ?? false,
          purchasable: d.purchasable ?? false,
        });
      })
      .catch(() => {});
  }

  function restorePending() {
    Promise.resolve()
      .then(() => sessionStorage.getItem("atscv_pending"))
      .then((raw) => {
        if (!raw) return;
        const pending = JSON.parse(raw) as { cv?: string; job?: string };
        const cv = pending.cv ?? "";
        const job = pending.job ?? "";
        if (cv) setCvText(cv);
        if (job) setJobText(job);
        sessionStorage.removeItem("atscv_pending");
        if (cv || job) {
          botText("Recuperé lo que tenías pendiente.");
        }
      })
      .catch(() => {});
  }

  function addUser(text: string) {
    setMessages((prev) => [...prev, { id: nextId(), role: "user", kind: "text", text }]);
  }

  function botText(text: string) {
    setTyping(true);
    window.setTimeout(() => {
      setTyping(false);
      setMessages((prev) => [...prev, { id: nextId(), role: "bot", kind: "text", text }]);
    }, 450 + Math.min(350, text.length * 4));
  }

  function botOptions(text: string | undefined, options: ChatOption[]) {
    setTyping(true);
    window.setTimeout(() => {
      setTyping(false);
      setMessages((prev) => [...prev, { id: nextId(), role: "bot", kind: "options", text, options }]);
    }, 350);
  }

  function botMsg(msg: Omit<ChatMsg, "id" | "role">) {
    setMessages((prev) => [...prev, { id: nextId(), role: "bot", ...msg }]);
  }

  function showMenu() {
    botOptions("¿Qué quieres hacer?", menuOptions());
  }

  function handleOption(opt: ChatOption) {
    if (opt.href) return;
    if (opt.intent === "menu") {
      addUser("Volver al menú");
      showMenu();
      return;
    }
    if (opt.intent) {
      if (pendingAsk) {
        setPendingAsk(null);
        setPendingAfter(null);
      }
      startIntent(opt.intent);
      return;
    }
  }

  function startIntent(intent: IntentId, label?: string) {
    addUser(label ?? intentLabel(intent));
    switch (intent) {
      case "match":
        startMatch();
        break;
      case "optimize":
        startOptimize();
        break;
      case "scan":
        startScan();
        break;
      case "load_cv":
        askCv("Por supuesto. Pega tu CV aquí o súbelo en PDF. No guardamos tus datos:", null);
        break;
      case "load_job":
        askJob("Pega la descripción de la oferta o extrae su texto desde la URL:", null);
        break;
      case "example":
        runExample();
        break;
      case "plans":
        showPlans();
        break;
      case "ask":
        botText("Adelante, pregúntame. Te respondo aquí mismo.");
        window.setTimeout(() => composerRef.current?.focus(), 100);
        break;
    }
  }

  function askCv(reason: string, after: IntentId | null) {
    setPendingAsk("cv");
    setPendingAfter(after);
    botMsg({ kind: "cv_input", text: reason });
  }

function askJob(reason: string, after: IntentId | null) {
    setPendingAsk("job");
    setPendingAfter(after);
    botMsg({
      kind: "job_input",
      text: reason,
      options: [{ id: "job-match", label: "Ver vacantes afines", intent: "match" }],
    });
  }

  function completeCv(text: string, label: string) {
    if (!text.trim()) return;
    setCvText(text);
    setPendingAsk(null);
    const after = pendingAfter;
    setPendingAfter(null);
    addUser(label);
    botText("Ya tengo tu CV. Ahora pega la oferta que te interesa o busca una vacante afín.");
    window.setTimeout(() => {
      if (after === "match") startMatch();
      else if (after === "scan") startScan();
      else if (after === "optimize") startOptimize();
      else botOptions("¿Qué quieres hacer con tu CV?", [
        { id: "c1", label: "Buscar ofertas para las que encajo", intent: "match" },
        { id: "c2", label: "Optimizar para una vacante", intent: "optimize" },
        { id: "c3", label: "Analizar mi CV solo", intent: "scan" },
      ]);
    }, 500);
  }

  function completeJob(text: string, label: string) {
    if (!text.trim()) return;
    setJobText(text);
    setPendingAsk(null);
    const after = pendingAfter;
    setPendingAfter(null);
    addUser(label);
    botText("Oferta cargada. La usaré como objetivo.");
    window.setTimeout(() => {
      if (after === "optimize") startOptimize();
      else botOptions("¿Qué hago con esta oferta?", [
        { id: "j1", label: "Optimizar mi CV para esta vacante", intent: "optimize" },
        { id: "j2", label: "Volver al menú", intent: "menu" },
      ]);
    }, 400);
  }

  function startOptimize() {
    if (!cvText.trim()) {
      askCv("Para optimizar necesito tu CV. Pégalo aquí o súbelo en PDF:", "optimize");
      return;
    }
    if (!jobText.trim()) {
      askJob("Y la oferta: pega la descripción del puesto o su URL.", "optimize");
      return;
    }
    runOptimize();
  }

  async function runOptimize(cv: string = cvText, job: string = jobText) {
    if (busy) return;
    setBusy("Optimizando tu CV para esa vacante…");
    try {
      const res = await fetch("/api/optimize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_cv_text: cv, job_description_text: job }),
        signal: AbortSignal.timeout(90_000),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 402) {
          botText("Agotaste tus optimizaciones gratis. Los planes desbloquean más, sin límite.");
          botOptions("¿Qué quieres hacer?", [
            { id: "u1", label: "Ver planes y precios", href: "/planes" },
            { id: "u2", label: "Volver al menú", intent: "menu" },
          ]);
          refreshUsage();
          return;
        }
        botText(data.error || "No pude optimizar tu CV ahora. Reintenta.");
        return;
      }
      const result = data as OptimizeResult;
      try {
        const lines = [result.tailored_cv.professional_summary];
        for (const exp of result.tailored_cv.optimized_experience) {
          lines.push(`${exp.role} — ${exp.company}`);
          lines.push(...exp.bullet_points);
        }
        localStorage.setItem("atscv_last_cv", lines.filter(Boolean).join("\n"));
      } catch {
        /* noop */
      }
      botMsg({ kind: "result", result: { type: "optimize", data: result } });
      botText(
        result.ats_affinity_score >= 70
          ? "Buen encaje: tu CV queda cerca de lo que piden. Mira las brechas y el changelog."
          : "Queda trabajo: revisa las brechas técnicas y cada cambio del changelog."
      );
      afterResult();
      refreshUsage();
    } catch (err) {
      const timeout =
        err instanceof Error && (err.name === "AbortError" || err.name === "TimeoutError");
      botText(timeout ? "La optimización tardó demasiado. Reintenta en unos segundos." : "No pude optimizar tu CV ahora. Reintenta.");
    } finally {
      setBusy(null);
    }
  }

  function startScan() {
    if (!cvText.trim()) {
      askCv("Para analizarte necesito tu CV. Pégalo aquí o súbelo en PDF:", "scan");
      return;
    }
    runScan();
  }

  async function runScan() {
    if (busy) return;
    setBusy("Analizando tu CV…");
    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_cv_text: cvText }),
        signal: AbortSignal.timeout(90_000),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 402) {
          botText("Agotaste tus análisis gratis. Los planes desbloquean más.");
          botOptions("¿Qué quieres hacer?", [
            { id: "u1", label: "Ver planes y precios", href: "/planes" },
            { id: "u2", label: "Volver al menú", intent: "menu" },
          ]);
          refreshUsage();
          return;
        }
        botText(data.error || "No pude analizar tu CV ahora. Reintenta.");
        return;
      }
      botMsg({ kind: "result", result: { type: "scan", data: data as ScanResponse } });
      botText("Aquí tienes tu diagnóstico ATS. Puedes subir el score con las sugerencias.");
      afterResult();
      refreshUsage();
    } catch (err) {
      const timeout =
        err instanceof Error && (err.name === "AbortError" || err.name === "TimeoutError");
      botText(timeout ? "El análisis tardó demasiado. Reintenta en unos segundos." : "No pude analizar tu CV ahora. Reintenta.");
    } finally {
      setBusy(null);
    }
  }

  function startMatch() {
    if (!cvText.trim()) {
      askCv("Para buscar vacantes afines necesito tu CV. Pégalo aquí o súbelo en PDF:", "match");
      return;
    }
    runMatch();
  }

  async function runMatch() {
    if (busy) return;
    setBusy("Comparando tu CV con las vacantes activas…");
    try {
      const res = await fetch("/api/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_cv_text: cvText }),
        signal: AbortSignal.timeout(90_000),
      });
      const data = await res.json();
      if (!res.ok) {
        botText(data.error || "No pude buscar vacantes ahora. Reintenta.");
        return;
      }
      const rows = (data.ofertas ?? []) as OfertaRow[];
      setTracked(new Set());
      botMsg({ kind: "result", result: { type: "match", data: rows } });
      if (rows.length === 0) botText("No hay vacantes que coincidan con tu perfil por ahora.");
      else botText(rows.length === 1 ? "Encontré 1 vacante afín." : `Encontré ${rows.length} vacantes afines. Guárdalas en tu embudo.`);
      afterResult();
    } catch {
      botText("No pude buscar vacantes ahora. Reintenta.");
    } finally {
      setBusy(null);
    }
  }

  function handleTrack(o: OfertaRow) {
    if (tracked.has(o.id)) return;
    const created = kanban.addItem({
      titulo: o.titulo,
      empresa: o.empresa,
      slug: o.slug,
      affinity: o.affinity,
    });
    if (created) setTracked((prev) => new Set(prev).add(o.id));
  }

  function afterResult() {
    botOptions("¿Qué sigue?", [
      { id: "n1", label: "Buscar ofertas para las que encajo", intent: "match" },
      { id: "n2", label: "Optimizar con otra oferta", intent: "optimize" },
      { id: "n3", label: "Volver al menú", intent: "menu" },
    ]);
  }

  function runExample() {
    setCvText(SAMPLE_CV);
    setJobText(SAMPLE_JOB);
    botText("Uso un CV de ejemplo para que veas el resultado sin pegarte nada.");
    window.setTimeout(() => runOptimize(SAMPLE_CV, SAMPLE_JOB), 600);
  }

  function usageText(): string {
    if (!usage) return "cargando…";
    if (usage.subscribed) return "Ilimitado (suscripción activa)";
    if (usage.remaining === 0) return "Sin optimizaciones restantes";
    if (usage.paidCredits > 0) return `${usage.remaining} optimizaciones restantes`;
    return `${usage.remaining} de ${FREE_LIMIT} gratis`;
  }

  function chatRemainingText(): string {
    return `Preguntas: ${chatRemaining}/${CHAT_FREE_PER_HOUR}`;
  }

  function showPlans() {
    botText(`Tienes ${usageText().toLowerCase()}. ${chatRemainingText()} del chat.`);
    botOptions("Los planes desbloquean créditos, PDF y carta de presentación:", [
      { id: "p1", label: "Ver planes y precios", href: "/planes" },
      { id: "p2", label: "Volver al menú", intent: "menu" },
    ]);
  }

  function chatHistory(): ChatMessage[] {
    const hist: ChatMessage[] = [];
    for (const m of messages) {
      if (m.kind === "text" && m.text) {
        hist.push({ role: m.role === "user" ? "user" : "assistant", content: m.text });
      }
    }
    return hist.slice(-7);
  }

  async function handleAsk(text: string) {
    if (busy) return;
    if (chatRemaining <= 0) {
      botText("Llegué al límite de preguntas por ahora; se renueva cada hora. Los botones de opciones no tienen límite.");
      botOptions("¿Qué quieres hacer?", menuOptions());
      return;
    }
    setBusy("Escribiendo…");
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...chatHistory(), { role: "user" as const, content: text }],
        }),
        signal: AbortSignal.timeout(30_000),
      });
      const data = await res.json();
      if (res.status === 429) {
        setChatRemaining(0);
        botText("Llegué al límite de preguntas por ahora; se renueva cada hora. Puedes seguir con los botones de opciones, que no tienen límite.");
        botOptions("¿Qué quieres hacer?", menuOptions());
        return;
      }
      if (!res.ok) {
        botText(data.error || "No pude responder ahora. Reintenta.");
        return;
      }
      setChatRemaining(typeof data.remaining === "number" ? data.remaining : chatRemaining);
      botText(data.reply);
      if (typeof data.remaining === "number" && data.remaining <= 3) {
        botText(`Me quedan ${data.remaining} preguntas para esta hora. Después sigo con los botones, sin límite.`);
      }
    } catch (err) {
      const timeout =
        err instanceof Error && (err.name === "AbortError" || err.name === "TimeoutError");
      botText(timeout ? "La respuesta tardó demasiado. Reintenta en unos segundos." : "No pude responder ahora. Reintenta.");
    } finally {
      setBusy(null);
    }
  }

  function detectIntent(text: string): IntentId | null {
    const s = text.toLowerCase();
    if (/vacante|oferta|puesto|encaj|afin|match/.test(s) && /busc|encaj|afin|match/.test(s)) return "match";
    if (/optimiz|adaptar mi cv|reformul/.test(s)) return "optimize";
    if (/analiz|solo mi cv|scane|estructura|score/.test(s)) return "scan";
    if (/cargar mi cv|subir mi cv|cargar cv|subir cv|pegar mi cv/.test(s)) return "load_cv";
    if (/cargar una oferta|cargar oferta|subir oferta|pegar.*oferta|agregar.*oferta/.test(s)) return "load_job";
    if (/ejemplo/.test(s)) return "example";
    if (/plan|precio|comprar|credito|pagar|suscrip/.test(s)) return "plans";
    return null;
  }

  function handleComposerSubmit() {
    const text = input.trim();
    if (!text || busy) return;
    setInput("");
    if (composerRef.current) composerRef.current.style.height = "auto";
    if (pendingAsk === "cv") {
      completeCv(text, "Pegué mi CV en el chat.");
      return;
    }
    if (pendingAsk === "job") {
      if (/^https?:\/\//i.test(text)) {
        void fetchJobFromUrl(text);
      } else {
        completeJob(text, "Pegué la oferta en el chat.");
      }
      return;
    }
    const intent = detectIntent(text);
    if (/menu|opciones|empezar|inicio/.test(text.toLowerCase())) {
      addUser(text);
      showMenu();
    } else if (intent) {
      startIntent(intent, text);
    } else {
      addUser(text);
      handleAsk(text);
    }
  }

  function resizeComposer(value: string) {
    setInput(value);
    const textarea = composerRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 180)}px`;
  }

  async function fetchJobFromUrl(url: string) {
    setBusy("Leyendo la oferta…");
    try {
      const res = await fetch("/api/fetch-job", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
        signal: AbortSignal.timeout(15_000),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "No pude leer esa URL.");
      completeJob(data.text, `Cargué la oferta desde ${url}`);
    } catch (err) {
      botText(err instanceof Error ? err.message : "No pude leer esa URL. Pega el texto de la oferta.");
    } finally {
      setBusy(null);
    }
  }

  function handleComposerPdf(text: string) {
    completeCv(text, "Adjunté mi CV.");
  }

  const statusText = busy ?? flash ?? [...messages].reverse().find((message) => message.role === "bot" && message.kind === "text")?.text ?? "";
  const conversationStarted = messages.length > 0 || typing || busy !== null;

  return (
    <main aria-busy={busy !== null} className="mx-auto w-full max-w-6xl min-w-0 px-4 pb-16 sm:px-6 sm:pb-24">
      <div className="sticky top-0 z-40 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-black bg-[var(--background)] py-2 text-[10px] font-semibold uppercase tracking-widest dark:border-[#333] sm:gap-6 sm:py-3 sm:text-[11px]">
        <Link href="/" className="-mx-2 inline-flex min-h-11 items-center px-2 hover:text-[#e30613] focus-visible:outline-2 focus-visible:outline-[#e30613] focus-visible:outline-offset-2 focus-visible:underline focus-visible:decoration-2">
          CVibe
        </Link>
        <div className="flex flex-wrap gap-x-4 sm:gap-6">
          <Link href="/vacantes" className="-mx-2 inline-flex min-h-11 items-center px-2 hover:text-[#e30613] focus-visible:outline-2 focus-visible:outline-[#e30613] focus-visible:outline-offset-2 focus-visible:underline focus-visible:decoration-2">
            Buscar vacantes
          </Link>
          <Link href="/tablero" className="-mx-2 inline-flex min-h-11 items-center px-2 hover:text-[#e30613] focus-visible:outline-2 focus-visible:outline-[#e30613] focus-visible:outline-offset-2 focus-visible:underline focus-visible:decoration-2">
            Mi embudo
          </Link>
          <Link href="/planes" className="-mx-2 inline-flex min-h-11 items-center px-2 hover:text-[#e30613] focus-visible:outline-2 focus-visible:outline-[#e30613] focus-visible:outline-offset-2 focus-visible:underline focus-visible:decoration-2">
            Planes
          </Link>
          {usage?.subscribed && <span className="text-[#e30613]">PRO</span>}
        </div>
      </div>

      {flash && (
        <div className="mb-6 border-2 border-black bg-black px-6 py-3 text-[11px] font-semibold uppercase tracking-widest text-white dark:border-[#333] dark:bg-[#f5f5f5] dark:text-[#0a0a0a]">
          <span>{flash}</span>
        </div>
      )}

      <section
        aria-label="Asistente de tu CV"
        className={`${conversationStarted ? "mx-auto max-w-4xl" : "mx-auto flex min-h-[calc(100svh-5rem)] max-w-[720px] flex-col justify-center"} min-w-0`}
      >
        {conversationStarted && (
          <div className="mb-5 flex items-baseline justify-between gap-4 px-1">
            <div>
              <p className="text-base font-bold tracking-tight">CVibe</p>
              <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                Tu asistente para adaptar el CV a cada oportunidad.
              </p>
            </div>
            <span className="hidden text-[10px] font-semibold uppercase tracking-widest text-neutral-500 dark:text-neutral-400 sm:block">
              CV + oferta = mejor postulación
            </span>
          </div>
        )}
        {!conversationStarted && (
          <div className="mb-7 text-center sm:mb-9">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">Asistente de tu CV</p>
            <h1 className="mt-3 text-3xl font-bold leading-none tracking-tighter text-balance sm:text-5xl">
              Un currículum hecho para cada postulación, en 30 segundos.
            </h1>
            <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-neutral-600 text-pretty dark:text-neutral-400">
              Pídele a tu asistente lo que necesites: adaptar tu CV, analizarlo o encontrar vacantes afines. Gratis y sin cuenta.
            </p>
            {initialJobText && (
              <p className="mt-4 text-[11px] font-semibold uppercase tracking-widest text-[#b0000a] dark:text-[#ff3b30]">
                Oferta objetivo cargada
              </p>
            )}
            <div className="mt-7 flex flex-wrap justify-center gap-2">
              {primaryOptions().map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => handleOption(option)}
                  className={option.primary
                    ? "inline-flex min-h-11 items-center border-2 border-black bg-black px-4 py-2 text-sm font-semibold text-white transition-colors hover:border-[#e30613] hover:bg-[#e30613] focus-visible:outline-2 focus-visible:outline-[#e30613] focus-visible:outline-offset-2 dark:border-[#333] dark:bg-[#f5f5f5] dark:text-[#0a0a0a] dark:hover:border-[#ff3b30] dark:hover:bg-[#ff3b30]"
                    : "inline-flex min-h-11 items-center border-2 border-black bg-white px-4 py-2 text-sm font-semibold transition-colors hover:bg-black hover:text-white focus-visible:outline-2 focus-visible:outline-[#e30613] focus-visible:outline-offset-2 dark:border-[#333] dark:bg-black dark:text-[#f5f5f5] dark:hover:bg-[#f5f5f5] dark:hover:text-[#0a0a0a]"}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="border-2 border-black bg-white dark:border-[#333] dark:bg-black">
        {conversationStarted && <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-black bg-white px-4 py-1.5 text-[10px] font-semibold uppercase tracking-widest dark:border-[#333] dark:bg-black">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                addUser("Abrir menú");
                showMenu();
              }}
              className="-mx-2 inline-flex min-h-11 items-center px-2 hover:text-[#e30613] focus-visible:underline"
            >
              Menú
            </button>
            <button
              type="button"
              onClick={() => startIntent("load_cv")}
              className="-mx-2 inline-flex min-h-11 items-center px-2 hover:text-[#e30613] focus-visible:underline"
              aria-label={cvText.trim() ? "CV cargado, pulsar para reemplazarlo" : "Cargar CV"}
            >
              {cvText.trim() ? "CV ✓" : "CV —"}
            </button>
            <button
              type="button"
              onClick={() => startIntent("load_job")}
              className="-mx-2 inline-flex min-h-11 items-center px-2 hover:text-[#e30613] focus-visible:underline"
              aria-label={jobText.trim() ? "Oferta cargada, pulsar para reemplazarla" : "Cargar oferta"}
            >
              {jobText.trim() ? "Oferta ✓" : "Oferta —"}
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-neutral-600 dark:text-neutral-400">
            <button
              type="button"
              onClick={() => startIntent("plans")}
              className="-mx-2 inline-flex min-h-11 items-center px-2 hover:text-[#e30613] focus-visible:underline"
            >
              Uso: {usageText()}
            </button>
            <span>{chatRemainingText()}</span>
          </div>
        </div>}

        <div
          ref={threadRef}
          className={`${conversationStarted ? "max-h-[65svh] min-h-[8rem]" : "hidden"} flex flex-col gap-4 overflow-y-auto p-4 sm:p-6`}
        >
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
            <AnimatePresence initial={false}>
              {messages.map((msg) => (
                <MessageItem
                  key={msg.id}
                  msg={msg}
                  cvText={cvText}
                  jobText={jobText}
                  onOption={handleOption}
                  onTrack={handleTrack}
                  tracked={tracked}
                />
              ))}
            </AnimatePresence>
            {typing && !busy && <TypingBubble label="Asistente" reduce={Boolean(reduce)} />}
            {busy && <TypingBubble label={busy} reduce={Boolean(reduce)} />}
          </div>
        </div>

        <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
          {statusText}
        </div>

        <div className={`${conversationStarted ? "border-t-2" : ""} sticky bottom-0 z-10 border-black bg-white p-3 sm:p-4 dark:bg-black`}>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-neutral-600 dark:text-neutral-400">
            {pendingAsk === "cv" ? "Tu CV" : pendingAsk === "job" ? "La oferta que te interesa" : "Escribe aquí"}
          </p>
          {pendingAsk === "cv" && (
            <div className="mb-3">
              <CvUploadButton
                compact
                onText={(text) => {
                  setPendingAsk(null);
                  handleComposerPdf(text);
                }}
                onError={(message) => message && botText(message)}
              />
            </div>
          )}
          <form
            className="flex items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              handleComposerSubmit();
            }}
          >
            <textarea
              ref={composerRef}
              value={input}
              onChange={(e) => resizeComposer(e.target.value)}
              aria-label="Escribe una pregunta o una instrucción"
              placeholder={pendingAsk === "cv" ? "O pega aquí el texto de tu CV…" : pendingAsk === "job" ? "Pega aquí la oferta o su URL…" : "Escribe una pregunta o una instrucción…"}
              rows={1}
              className="min-h-11 min-w-0 flex-1 resize-none overflow-y-auto border border-black bg-white px-3 py-2 text-sm placeholder-neutral-600 focus:outline-none focus:ring-2 focus:ring-black dark:border-[#333] dark:bg-[#111111] dark:placeholder-neutral-500 dark:focus:ring-[#f5f5f5]"
            />
            <button
              type="submit"
              disabled={!input.trim() || busy !== null}
              className="shrink-0 min-h-11 bg-black px-5 py-1 text-[11px] font-semibold uppercase tracking-widest text-white transition-colors enabled:hover:bg-[#e30613] focus-visible:outline-2 focus-visible:outline-[#e30613] focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-30 dark:bg-[#f5f5f5] dark:text-[#0a0a0a]"
            >
              Enviar →
            </button>
          </form>
          <p className="mt-2 text-[11px] text-neutral-500 dark:text-neutral-400">
            El asistente solo habla de esta web: optimizar, analizar y buscar vacantes. No almacenamos tu CV.
          </p>
        </div>
        </div>
      </section>

      <HomeSeo />
    </main>
  );
}

function MessageItem({
  msg,
  cvText,
  jobText,
  onOption,
  onTrack,
  tracked,
}: {
  msg: ChatMsg;
  cvText: string;
  jobText: string;
  onOption: (opt: ChatOption) => void;
  onTrack: (o: OfertaRow) => void;
  tracked: Set<string>;
}) {
  if (msg.kind === "result") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="space-y-3 border border-black bg-white p-4 dark:border-[#333] dark:bg-[#111111]"
      >
        {msg.result?.type === "optimize" && (
          <OptimizeResultBody result={msg.result.data} cvText={cvText} jobText={jobText} />
        )}
        {msg.result?.type === "scan" && <ScanResult result={msg.result.data} />}
        {msg.result?.type === "match" && (
          <MatchResultBody
            rows={msg.result.data}
            tracked={tracked}
            onTrack={onTrack}
          />
        )}
      </motion.div>
    );
  }

  const isUser = msg.role === "user";
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={isUser ? "flex justify-end" : "flex flex-col items-start gap-2"}
    >
      {!isUser && (
          <span className="text-[10px] font-semibold uppercase tracking-widest text-[#e30613]">
            CVibe
        </span>
      )}
      {msg.kind === "text" && (
        <p
          className={
            isUser
              ? "max-w-[85%] bg-black px-4 py-2.5 text-sm text-white dark:bg-[#f5f5f5] dark:text-[#0a0a0a]"
              : "max-w-[85%] border-2 border-black bg-white px-4 py-2.5 text-sm dark:border-[#333] dark:bg-black"
          }
        >
          {msg.text}
        </p>
      )}
      {msg.kind === "options" && msg.options && (
        <div className="w-full space-y-2">
          {msg.text && <p className="text-sm text-neutral-600 dark:text-neutral-400">{msg.text}</p>}
          <div className="flex flex-wrap gap-2">
            {msg.options.map((opt) =>
              opt.href ? (
                <Link
                  key={opt.id}
                  href={opt.href}
                  className={
                    opt.primary
                      ? "inline-flex min-h-11 items-center border-2 border-black bg-black px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:border-[#e30613] hover:bg-[#e30613] focus-visible:outline-2 focus-visible:outline-[#e30613] focus-visible:outline-offset-2 dark:border-[#333] dark:bg-[#f5f5f5] dark:text-[#0a0a0a] dark:hover:border-[#ff3b30] dark:hover:bg-[#ff3b30] dark:hover:text-white"
                      : "inline-flex min-h-11 items-center border-2 border-black bg-white px-3 py-1.5 text-sm font-semibold transition-colors hover:bg-black hover:text-white focus-visible:outline-2 focus-visible:outline-[#e30613] focus-visible:outline-offset-2 dark:border-[#333] dark:bg-black dark:text-[#f5f5f5] dark:hover:bg-[#f5f5f5] dark:hover:text-[#0a0a0a]"
                  }
                >
                  {opt.label}
                </Link>
              ) : (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onOption(opt)}
                  className={
                    opt.primary
                      ? "inline-flex min-h-11 items-center border-2 border-black bg-black px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:border-[#e30613] hover:bg-[#e30613] focus-visible:outline-2 focus-visible:outline-[#e30613] focus-visible:outline-offset-2 dark:border-[#333] dark:bg-[#f5f5f5] dark:text-[#0a0a0a] dark:hover:border-[#ff3b30] dark:hover:bg-[#ff3b30] dark:hover:text-white"
                      : "inline-flex min-h-11 items-center border-2 border-black bg-white px-3 py-1.5 text-sm font-semibold transition-colors hover:bg-black hover:text-white focus-visible:outline-2 focus-visible:outline-[#e30613] focus-visible:outline-offset-2 dark:border-[#333] dark:bg-black dark:text-[#f5f5f5] dark:hover:bg-[#f5f5f5] dark:hover:text-[#0a0a0a]"
                  }
                >
                  {opt.label}
                </button>
              )
            )}
          </div>
        </div>
      )}
      {msg.kind === "cv_input" && msg.text && <p className="max-w-[85%] border-2 border-black bg-white px-4 py-2.5 text-sm dark:border-[#333] dark:bg-black">{msg.text}</p>}
      {msg.kind === "job_input" && (
        <div className="max-w-[85%] space-y-2">
          {msg.text && <p className="border-2 border-black bg-white px-4 py-2.5 text-sm dark:border-[#333] dark:bg-black">{msg.text}</p>}
          {msg.options && <div className="flex flex-wrap gap-2">{msg.options.map((opt) => <button key={opt.id} type="button" onClick={() => onOption(opt)} className="min-h-11 border-2 border-black bg-white px-3 py-1.5 text-sm font-semibold transition-colors hover:bg-black hover:text-white focus-visible:outline-2 focus-visible:outline-[#e30613] focus-visible:outline-offset-2 dark:border-[#333] dark:bg-black dark:text-[#f5f5f5] dark:hover:bg-[#f5f5f5] dark:hover:text-[#0a0a0a]">{opt.label}</button>)}</div>}
        </div>
      )}
    </motion.div>
  );
}

function OptimizeResultBody({ result, cvText, jobText }: { result: OptimizeResult; cvText: string; jobText: string }) {
  return (
    <div className="space-y-6">
      <AtsScore score={result.ats_affinity_score} />
      <SkillGaps gaps={result.technical_skill_gaps} />
      <ChangelogTable entries={result.changelog} />
      <CvPreview cv={result.tailored_cv} sourceText={cvText} />
      <div className="border-t-2 border-black pt-6 dark:border-[#333]">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
          Tu CV está listo
        </p>
        <div className="mt-4 flex flex-col items-start gap-4 border-2 border-black bg-black px-6 py-6 dark:border-[#333] dark:bg-[#f5f5f5]">
          <h3 className="text-lg font-bold tracking-tight text-white dark:text-[#0a0a0a]">
            Descarga tu CV optimizado
          </h3>
          <PdfButton cv={result.tailored_cv} sourceText={cvText} locked={!result.pdf_allowed} invert />
        </div>
      </div>
      {result.cover_letter_available && (
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#e30613]">
            Carta de presentación
          </p>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            Genera una carta personalizada para esta vacante basada en tu CV.
          </p>
          <CoverLetterButton
            cvText={cvText}
            jobText={jobText}
            unlocked={result.cover_letter_available}
          />
        </div>
      )}
    </div>
  );
}

function MatchResultBody({
  rows,
  tracked,
  onTrack,
}: {
  rows: OfertaRow[];
  tracked: Set<string>;
  onTrack: (o: OfertaRow) => void;
}) {
  if (rows.length === 0) {
    return (
      <p className="text-sm text-neutral-600 dark:text-neutral-400">
        No hay vacantes que coincidan con tu perfil por ahora.
      </p>
    );
  }
  return (
    <div className="grid grid-cols-1 gap-px border border-black bg-black dark:border-neutral-800 dark:bg-neutral-800 md:grid-cols-2">
      {rows.map((o) => (
        <div key={o.id} className="bg-white p-5 dark:bg-neutral-900">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="text-base font-bold tracking-tight">{o.titulo}</h3>
            <span className="shrink-0 text-2xl font-bold tabular-nums text-[#e30613]">
              {Math.round(o.affinity ?? 0)}%
            </span>
          </div>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            {o.empresa} · {o.ubicacion}
            {o.salario ? ` · ${o.salario}` : ""}
          </p>
          <div className="mt-3 flex flex-wrap gap-1">
            {o.requisitos.slice(0, 5).map((r) => (
              <span key={r} className="border border-black px-2.5 py-1 text-xs font-medium dark:border-[#333]">
                {r}
              </span>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-4">
            <Link
              href={`/ofertas/${o.slug}`}
              className="inline-flex min-h-11 items-center text-sm font-semibold uppercase tracking-widest text-[#e30613] hover:underline focus-visible:outline-2 focus-visible:outline-[#e30613] focus-visible:outline-offset-2"
            >
              Ver vacante →
            </Link>
            <button
              type="button"
              onClick={() => onTrack(o)}
              disabled={tracked.has(o.id)}
              className="min-h-11 border border-black px-3 py-1 text-[11px] font-semibold uppercase tracking-widest transition-colors hover:bg-black hover:text-white disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-black dark:border-[#333] dark:hover:bg-[#f5f5f5] dark:hover:text-[#0a0a0a] dark:disabled:hover:bg-transparent dark:disabled:hover:text-[#f5f5f5]"
            >
              {tracked.has(o.id) ? "En embudo" : "Seguir"}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

function TypingBubble({ label, reduce }: { label: string; reduce: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="flex flex-col items-start gap-1"
    >
      <span className="text-[10px] font-semibold uppercase tracking-widest text-[#e30613]">{label}</span>
      <span className="inline-flex items-center gap-1.5 border-2 border-black bg-white px-4 py-2.5 dark:border-[#333] dark:bg-black">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            aria-hidden="true"
            className="size-1.5 rounded-full bg-neutral-500"
            initial={reduce ? false : { opacity: 0.25, y: 0 }}
            animate={reduce ? undefined : { opacity: [0.25, 1, 0.25], y: [0, -3, 0] }}
            transition={{ duration: 1, repeat: Infinity, delay: i * 0.18 }}
          />
        ))}
        <span className="sr-only">Escribiendo…</span>
      </span>
    </motion.div>
  );
}
