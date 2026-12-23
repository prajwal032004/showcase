"use client";

import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUp, ArrowUpRight, Check, Copy, Eye, Maximize2, Minimize2, RotateCcw, Send, Sparkles, X } from "lucide-react";
import { respondSmart, welcome, type BotReply, type ChatAction, type Context } from "@/lib/ai/engine";
import type { Estimate } from "@/lib/ai/estimator";
import { planText } from "@/lib/ai/planText";
import { openProjectPreview } from "@/components/showcase/previewBus";
import { useToast } from "@/components/layout/Providers";
import { copyText, cn } from "@/lib/utils";
import { site } from "@/lib/site";
import { getProject } from "@/lib/projects";

type Msg = { id: number; role: "user" | "bot"; text: string; reply?: BotReply; streamed?: boolean };
const STORE = "tevanza-chat-2";
const EASE = [0.16, 1, 0.3, 1] as const;

/** Tiny markdown: **bold**, *italic*, line breaks, bullet lines. */
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split("\n").map((line, i) => {
        const parts = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((p, j) =>
          p.startsWith("**") ? (
            <strong key={j} className="font-semibold text-ink">
              {p.slice(2, -2)}
            </strong>
          ) : p.startsWith("*") && p.length > 2 ? (
            <em key={j}>{p.slice(1, -1)}</em>
          ) : (
            <Fragment key={j}>{p}</Fragment>
          )
        );
        const bullet = line.startsWith("• ");
        return (
          <span key={i} className={cn("block", bullet && "pl-4 -indent-3 mt-1", !line && "h-2")}>
            {parts}
          </span>
        );
      })}
    </>
  );
}

/** The visitor's website plan: pages, features and timeline. */
function PlanCard({ e }: { e: Estimate }) {
  const features = e.features.filter((f) => f.id !== "speed");
  return (
    <div className="mt-3 overflow-hidden rounded-2xl bg-[linear-gradient(150deg,var(--color-deep),var(--color-ink))] p-4 text-lav">
      <div className="flex items-end justify-between gap-4">
        <p className="font-display text-lg font-normal leading-tight tracking-[-0.02em]">{e.industry ?? e.type}</p>
        <p className="shrink-0 text-right font-display text-lg font-medium leading-tight tracking-[-0.02em] text-ember">
          {e.weeks[0]}–{e.weeks[1]} weeks
        </p>
      </div>
      <p className="mt-4 text-xs text-lav/70">{e.pageCount === 1 ? "One page" : `Pages (around ${e.pageCount})`}</p>
      <ul className="mt-1.5 flex flex-wrap gap-1.5">
        {e.pages.slice(0, 9).map((p, i) => (
          <motion.li key={p} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE, delay: i * 0.03 }} className="rounded-full bg-lav/12 px-2.5 py-1 text-xs">
            {p}
          </motion.li>
        ))}
      </ul>
      <div className="mt-3 flex gap-1 overflow-hidden rounded-full text-[0.62rem]">
        {e.phases.map((p, i) => (
          <span key={p.id} style={{ flexGrow: p.days }} className={cn("basis-0 truncate px-2 py-1", i === 2 ? "bg-ember/30" : "bg-lav/12")} title={`${p.label}: ~${p.days} days`}>
            {p.label.split(" ")[0]}
          </span>
        ))}
      </div>
      <p className="mt-2 text-[0.7rem] text-lav/60">{e.tier} scope · shaped most by {e.drivers[0]?.toLowerCase()}</p>
      {features.length > 0 && (
        <>
          <p className="mt-4 text-xs text-lav/70">Features</p>
          <ul className="mt-1.5 space-y-1.5">
            {features.map((f) => (
              <li key={f.id} className="flex items-start gap-2 text-[0.82rem] leading-snug">
                <Check className="mt-0.5 size-3.5 shrink-0 text-ember" aria-hidden />
                {f.label}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

/** Real client sites, shown as small tappable previews. */
function ProjectCards({ slugs }: { slugs: string[] }) {
  return (
    <div className={cn("mt-3 grid gap-2", slugs.length > 1 && "grid-cols-2")}>
      {slugs.map((slug) => {
        const p = getProject(slug);
        if (!p) return null;
        return (
          <button key={slug} type="button" onClick={() => openProjectPreview(slug)} className="group overflow-hidden rounded-xl text-left ring-1 ring-ink/10" aria-label={`Preview ${p.title}`}>
            <span className="relative block aspect-[16/10] overflow-hidden" style={{ background: p.theme.bg }}>
              <Image src={p.media.desktop} alt="" fill sizes="360px" className="object-cover object-top transition-transform duration-700 group-hover:scale-105" />
            </span>
            <span className="block px-3 py-2 text-[0.8rem] font-medium text-ink">{p.short}</span>
          </button>
        );
      })}
    </div>
  );
}

export default function ChatPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const toast = useToast();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [ctx, setCtx] = useState<Context>({ turns: 0 });
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [streamId, setStreamId] = useState<number | null>(null);
  const [shown, setShown] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const idRef = useRef(1);
  // Start loading the on-device model as soon as the assistant opens

  // Restore session conversation
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORE);
      if (raw) {
        const saved = JSON.parse(raw) as { msgs: Msg[]; ctx: Context };
        setMsgs(saved.msgs.map((m) => ({ ...m, streamed: true })));
        setCtx(saved.ctx);
        idRef.current = Math.max(1, ...saved.msgs.map((m) => m.id)) + 1;
        return;
      }
    } catch {}
    setMsgs([{ id: idRef.current++, role: "bot", text: welcome.text, reply: welcome, streamed: true }]);
  }, []);

  useEffect(() => {
    if (!msgs.length) return;
    try {
      sessionStorage.setItem(STORE, JSON.stringify({ msgs: msgs.slice(-40), ctx }));
    } catch {}
  }, [msgs, ctx]);

  // Stream the latest bot message character-by-character (feels live, stays fast)
  useEffect(() => {
    if (streamId == null) return;
    const m = msgs.find((x) => x.id === streamId);
    if (!m) return;
    let n = 0;
    const chunk = Math.max(3, Math.round(m.text.length / 60)); // ~1s for any length
    const finish = () => {
      clearInterval(iv);
      setShown(m.text.length);
      setMsgs((all) => all.map((x) => (x.id === streamId ? { ...x, streamed: true } : x)));
      setStreamId(null);
    };
    const iv = window.setInterval(() => {
      if (document.hidden) return finish();
      n = Math.min(m.text.length, n + chunk);
      setShown(n);
      if (n >= m.text.length) finish();
    }, 16);
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [streamId]);

  // Auto-scroll
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [msgs.length, shown, typing]);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 300);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const ask = useCallback(
    (q: string) => {
      const text = q.trim();
      if (!text || typing) return;
      setInput("");
      setMsgs((m) => [...m, { id: idRef.current++, role: "user", text, streamed: true }]);
      setTyping(true);
      const started = performance.now();
      respondSmart(text, ctx).then(({ reply, ctx: next }) => {
      const think = Math.max(0, Math.min(1100, 380 + text.length * 6 + (reply.estimate ? 450 : 0)) - (performance.now() - started));
      setTimeout(() => {
        const id = idRef.current++;
        setTyping(false);
        setShown(0);
        setMsgs((m) => [...m, { id, role: "bot", text: reply.text, reply, streamed: false }]);
        setStreamId(id);
        setCtx(next);
      }, think);
      });
    },
    [ctx, typing]
  );

  useEffect(() => {
    const on = (e: Event) => ask((e as CustomEvent<string>).detail);
    window.addEventListener("tevanza:chat-ask", on);
    return () => window.removeEventListener("tevanza:chat-ask", on);
  }, [ask]);

  const runAction = async (a: ChatAction) => {
    switch (a.kind) {
      case "navigate":
        if (a.href.startsWith("http")) window.open(a.href, "_blank", "noopener,noreferrer");
        else router.push(a.href);
        if (window.innerWidth < 640) onClose();
        break;
      case "preview":
        openProjectPreview(a.slug);
        break;
      case "copy":
        toast((await copyText(a.text)) ? "Copied to clipboard" : "Couldn't copy", "ok");
        break;
      case "prefill":
        if (await copyText(planText(a.estimate, a.description))) {
          toast("Plan copied. Paste it into the enquiry form.");
          window.open(site.contactUrl, "_blank", "noopener,noreferrer");
        } else toast("Couldn't copy the plan", "error");
        break;
      case "link":
        window.open(a.href, "_blank", "noopener,noreferrer");
        break;
    }
  };

  const reset = () => {
    try {
      sessionStorage.removeItem(STORE);
    } catch {}
    setCtx({ turns: 0 });
    setStreamId(null);
    setMsgs([{ id: idRef.current++, role: "bot", text: welcome.text, reply: welcome, streamed: true }]);
  };

  const last = msgs[msgs.length - 1];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="false"
          aria-label={`${site.shortName} assistant`}
          data-lenis-prevent
          data-native-context
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.97 }}
          transition={{ duration: 0.45, ease: EASE }}
          style={{ transformOrigin: "bottom right" }}
          className={cn(
            "fixed inset-x-2 bottom-20 top-20 z-[96] flex flex-col overflow-hidden bg-lav shadow-[0_40px_100px_-30px_rgb(var(--rgb-night)/.65)] ring-1 ring-ink/[0.08] transition-[width,height] duration-500 ease-[var(--ease-out-expo)] sm:inset-auto sm:bottom-24 sm:right-6",
            expanded ? "sm:h-[calc(100svh-13rem)] sm:w-[min(820px,calc(100vw-3rem))]" : "sm:h-[min(680px,calc(100svh-9rem))] sm:w-[430px]"
          )}
        >
          {/* Header */}
          <div className="relative flex items-center gap-3 overflow-hidden bg-deep px-5 py-4 text-lav">
            <span className="relative grid size-10 place-items-center rounded-full bg-lav/15">
              <Sparkles className="size-5" aria-hidden />
              <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-deep bg-ember" />
            </span>
            <div className="relative min-w-0 flex-1">
              <p className="font-display text-lg font-medium leading-tight tracking-[-0.02em]">{site.shortName} Assistant</p>
              <p className="flex items-center gap-1.5 text-xs text-lav/65" aria-live="polite">
                <span className="inline-block size-1.5 rounded-full bg-ember" aria-hidden />
                Ready to help
              </p>
            </div>
            <button type="button" onClick={reset} aria-label="Start a new conversation" className="relative grid size-9 place-items-center rounded-full text-lav/70 hover:bg-lav/10 hover:text-lav">
              <RotateCcw className="size-4" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => setExpanded((e) => !e)}
              aria-label={expanded ? "Shrink assistant" : "Expand assistant"}
              aria-pressed={expanded}
              title={expanded ? "Shrink" : "Expand"}
              className="relative hidden size-9 place-items-center rounded-full text-lav/70 hover:bg-lav/10 hover:text-lav sm:grid"
            >
              {expanded ? <Minimize2 className="size-4" aria-hidden /> : <Maximize2 className="size-4" aria-hidden />}
            </button>
            <button type="button" onClick={onClose} aria-label="Close assistant" className="relative grid size-9 place-items-center rounded-full text-lav/70 hover:bg-lav/10 hover:text-lav">
              <X className="size-4" aria-hidden />
            </button>
          </div>

          {/* Messages */}
          <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-5" aria-live="polite">
            {msgs.map((m) => {
              const isStreaming = m.id === streamId;
              const text = isStreaming ? m.text.slice(0, shown) : m.text;
              const showExtras = m.role === "bot" && (m.streamed || false) && !isStreaming;
              return (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, ease: EASE }}
                  className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}
                >
                  <div className={cn(expanded ? "max-w-[75%]" : "max-w-[88%]", m.role === "user" && "text-right")}>
                    <div
                      className={cn(
                        "inline-block text-left text-[0.95rem] leading-relaxed",
                        m.role === "user"
                          ? "rounded-2xl rounded-br-md bg-deep px-4 py-2.5 text-lav"
                          : "rounded-2xl rounded-bl-md bg-paper px-4 py-3 text-ink/80 ring-1 ring-ink/[0.05]"
                      )}
                    >
                      {m.role === "bot" ? <Rich text={text} /> : m.text}
                      {isStreaming && <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse rounded-sm bg-deep align-middle" />}
                      {showExtras && m.reply?.estimate && <PlanCard e={m.reply.estimate} />}
                      {showExtras && !!m.reply?.projects?.length && <ProjectCards slugs={m.reply.projects} />}
                    </div>
                    {showExtras && m.reply?.actions && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {m.reply.actions.map((a) => (
                          <button
                            key={a.label}
                            type="button"
                            onClick={() => runAction(a)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-deep/10 px-3 py-2 text-[0.8rem] font-medium leading-none text-deep transition-colors hover:bg-deep hover:text-lav"
                          >
                            {a.kind === "preview" ? <Eye className="size-3.5" aria-hidden /> : a.kind === "copy" ? <Copy className="size-3.5" aria-hidden /> : a.kind === "link" ? <ArrowUpRight className="size-3.5" aria-hidden /> : <ArrowRight className="size-3.5" aria-hidden />}
                            {a.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
            <AnimatePresence>
              {typing && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-2 text-xs text-ink/50">
                  <span className="flex gap-1 rounded-2xl rounded-bl-md bg-paper px-4 py-3 ring-1 ring-ink/[0.05]">
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        className="size-1.5 rounded-full bg-deep/60"
                        animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
                        transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
                      />
                    ))}
                  </span>
                  Thinking…
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Suggestions */}
          {last?.role === "bot" && last.reply?.chips && !typing && streamId == null && (
            <div className="flex flex-wrap gap-1.5 px-4 pb-3">
              {last.reply.chips.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => ask(c)}
                  className="shrink-0 rounded-full border border-ink/15 bg-paper px-3 py-2 text-[0.8rem] leading-none text-ink/85 transition-colors hover:border-deep hover:bg-deep hover:text-lav"
                >
                  {c}
                </button>
              ))}
            </div>
          )}

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
            className="border-t border-ink/[0.07] bg-paper/70 p-3"
          >
            <div className="flex items-end gap-2 rounded-2xl bg-paper p-1.5 pl-4 ring-1 ring-ink/10 focus-within:ring-2 focus-within:ring-ember">
              <label htmlFor="chat-input" className="sr-only">
                Message
              </label>
              <textarea
                id="chat-input"
                ref={inputRef}
                rows={1}
                value={input}
                maxLength={600}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    ask(input);
                  }
                }}
                placeholder="Ask anything, or describe your business"
                className="max-h-28 min-h-9 flex-1 resize-none bg-transparent py-2 text-sm text-ink outline-none placeholder:text-ink/55"
              />
              <button
                type="submit"
                disabled={!input.trim() || typing}
                aria-label="Send message"
                className="grid size-9 shrink-0 place-items-center rounded-xl bg-deep text-lav transition-all disabled:opacity-30 enabled:hover:bg-ink"
              >
                {input.trim() ? <Send className="size-4" aria-hidden /> : <ArrowUp className="size-4" aria-hidden />}
              </button>
            </div>
            <p className="mt-2 text-center text-[0.72rem] text-ink/60">Runs privately in your browser. Plans are a starting point, not a quote.</p>
          </form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
