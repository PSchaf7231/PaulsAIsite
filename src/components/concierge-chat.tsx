"use client";
import { Cormorant_Garamond } from "next/font/google";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { Send, MapPin, Heart, RotateCcw } from "lucide-react";
import { mapsUrl } from "@/lib/maps";
import { ActionCard } from "./pax-chat";
import { activityReady } from "@/lib/activity-client";
import type { PublicPaxState } from "@/lib/pax";
import s from "./concierge.module.css";

const starters = [
  { label: "Dinner tonight", text: "Where should we go for dinner tonight?" },
  { label: "Happy hour", text: "Where's a good happy hour near here?" },
  { label: "Beach day", text: "Which beach should we go to tomorrow?" },
  { label: "Live music", text: "Is there any live music tonight?" },
  { label: "Brunch", text: "Best brunch spot this weekend?" },
  { label: "Thinking of living here?", text: "What's it like to actually live in Delray Beach?" },
];

// Small, safe formatter for chat replies: **bold**, bullet and numbered lines, and
// tap-to-call US phone numbers. Builds React nodes only; never injects HTML.
function inline(text: string, key: string): ReactNode[] {
  const out: ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*)|(\(?\b\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b)/g;
  let last = 0, m: RegExpExecArray | null, i = 0;
  while ((m = pattern.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1]) out.push(<strong key={`${key}-b${i++}`}>{m[1].slice(2, -2)}</strong>);
    else out.push(<a key={`${key}-p${i++}`} href={`tel:+1${m[2].replace(/\D/g, "")}`}>{m[2]}</a>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}
export function Formatted({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/);
  return <>{blocks.map((block, b) => {
    const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
    const list = lines.length > 0 && lines.every((l) => /^([-*•]|\d+[.)])\s+/.test(l));
    if (list) return <ul key={b}>{lines.map((l, i) => <li key={i}>{inline(l.replace(/^([-*•]|\d+[.)])\s+/, ""), `${b}-${i}`)}</li>)}</ul>;
    return <p key={b}>{lines.map((l, i) => <Fragment key={i}>{i > 0 && <br />}{inline(l.replace(/^#+\s*/, ""), `${b}-${i}`)}</Fragment>)}</p>;
  })}</>;
}

const titleFont = Cormorant_Garamond({ subsets: ["latin"], weight: ["600"], display: "swap" });

export default function ConciergeChat() {
  const [session, setSession] = useState<PublicPaxState | null>(null);
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [automaticTexts, setAutomaticTexts] = useState(false);
  const [started, setStarted] = useState(false);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState("");
  const [stream, setStream] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showPlaces, setShowPlaces] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const sending = useRef(false);
  const retry = useRef<{ text: string; turnId: string } | null>(null);

  useEffect(() => {
    let live = true;
    fetch("/api/pax/session", { cache: "no-store" })
      .then(async (r) => { const body = await r.json(); if (!r.ok) throw new Error(body.error); return body; })
      .then((body) => {
        if (!live) return;
        setSession(body.session); setConfigured(body.configured); setAutomaticTexts(!!body.automaticTexts);
        if (body.session?.messages?.length) setStarted(true);
      })
      .catch(() => { if (live) setConfigured(false); });
    return () => { live = false; };
  }, []);
  useEffect(() => { const box = log.current; if (box) box.scrollTop = box.scrollHeight; }, [session, stream, pending]);

  async function send(raw = draft) {
    const text = raw.trim();
    if (!text || sending.current) return;
    setStarted(true);
    sending.current = true; setBusy(true); setError(""); setStream(""); setPending(text); setDraft("");
    const turn = retry.current?.text === text ? retry.current : { text, turnId: crypto.randomUUID() };
    retry.current = turn;
    // One quiet automatic retry: the same turnId is safe to resend, and a first attempt can
    // fail on a cold start or while page-visit tracking briefly holds the conversation.
    let lastError: unknown;
    for (let attempt = 0; attempt < 2; attempt++) {
    if (attempt > 0) { setStream(""); await new Promise((r) => setTimeout(r, 1200)); }
    try {
      await activityReady();
      const response = await fetch("/api/pax/chat", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...turn, consent: true, persona: "concierge" }),
      });
      if (!response.ok) { const body = await response.json().catch(() => ({})); throw new Error(body.error || "Madison is unavailable right now. Please try again."); }
      const reader = response.body?.getReader();
      if (!reader) throw new Error("No reply was received.");
      const decoder = new TextDecoder();
      let buffer = "", finished = false;
      const consume = (line: string) => {
        if (!line.trim()) return;
        const item = JSON.parse(line);
        if (item.type === "text") setStream((v) => v + item.text);
        if (item.type === "error") throw new Error(item.error);
        if (item.type === "done") { setSession(item.session); finished = true; retry.current = null; }
      };
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let nl;
        while ((nl = buffer.indexOf("\n")) >= 0) { consume(buffer.slice(0, nl)); buffer = buffer.slice(nl + 1); }
      }
      buffer += decoder.decode();
      if (buffer.trim()) consume(buffer);
      if (!finished) throw new Error("The connection dropped. Tap send again and Madison will pick up where she left off.");
      lastError = undefined;
      break;
    } catch (e) {
      lastError = e;
    }
    }
    try {
      if (lastError) {
        setError(lastError instanceof Error ? lastError.message : "Madison couldn't reply. Please try again.");
        setDraft(text);
      }
    } finally {
      setBusy(false); sending.current = false; setStream(""); setPending("");
    }
  }

  async function newChat() {
    if (sending.current) return;
    sending.current = true; setBusy(true); setError("");
    try {
      const response = await fetch("/api/pax/new-chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error || "Couldn't start a new chat. Please try again.");
      setSession(body.session); retry.current = null; setDraft(""); setShowPlaces(false); setStarted(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't start a new chat. Please try again.");
    } finally {
      setBusy(false); sending.current = false;
    }
  }

  async function confirm(actionId: string, accepted: boolean, smsConsent = false, emailConsent = false) {
    if (sending.current) return;
    sending.current = true; setBusy(true); setError("");
    try {
      const r = await fetch("/api/pax/action", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "confirm", actionId, accepted, smsConsent, emailConsent }) });
      const body = await r.json();
      if (!r.ok) throw new Error(body.error);
      setSession(body.session);
    } catch (e) { setError(e instanceof Error ? e.message : "Couldn't save that. Please try again."); }
    finally { setBusy(false); sending.current = false; }
  }

  const messages = session?.messages ?? [];
  const pendingActions = session?.actions.filter((a) => a.status === "pending") ?? [];
  const remembered = session?.concierge?.likes ?? [];
  const places = session?.concierge?.places ?? [];
  // Map buttons for the places Madison recorded while answering a given guest message.
  const placesFor = (userMessageId?: string) => (userMessageId ? places.filter((p) => p.turnId === userMessageId) : []);
  const dateLabel = (iso: string) => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(new Date(iso));

  return (
    <div className={s.page} data-concierge-app>
      <section className={s.card} aria-label="Chat with Madison, your Delray concierge">
        <header className={s.head}>
          <img className={s.photo} src="/images/team/3-madison.webp" alt="Madison" width={44} height={44} />
          <div>
            <strong className={`${s.title} ${titleFont.className}`}>Just Ask Madison</strong>
            <small>Your Delray &amp; Boca concierge</small>
          </div>
          <div className={s.headActions}>
            {places.length > 0 && (
              <button type="button" className={s.placesButton} aria-expanded={showPlaces} onClick={() => setShowPlaces((v) => !v)}>
                <MapPin size={13} /> Places ({places.length})
              </button>
            )}
            {messages.length > 0 && (
              <button type="button" className={s.placesButton} disabled={busy} onClick={() => void newChat()} aria-label="Start a new chat">
                <RotateCcw size={13} /> New chat
              </button>
            )}
          </div>
        </header>
        {showPlaces && (
          <div className={s.placesPanel} aria-label="Places Madison has sent you">
            <p className={s.placesTitle}>Places Madison has sent you</p>
            <ul>
              {[...places].reverse().map((p) => (
                <li key={p.name}>
                  <div>
                    <strong className={s.placeName}>{p.name}{p.feedback === "liked" && <Heart size={14} className={s.heart} aria-label="You liked this" />}</strong>
                    <small>{[p.about, p.city, `sent ${dateLabel(p.lastSentAt || p.sentAt)}`].filter(Boolean).join(" · ")}</small>
                  </div>
                  <a href={mapsUrl(p)} target="_blank" rel="noopener noreferrer">Map</a>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className={s.log} ref={log} role="log" aria-live="polite" aria-label="Conversation">
          <div className={`${s.msg} ${s.assistant}`}>
            <p>{remembered.length ? "Welcome back! " : "Hey there! "}I&apos;m Madison, your guide to Delray Beach and Boca Raton. Dinner, a great happy hour, a beach for tomorrow, live music tonight? Tell me what you&apos;re in the mood for.</p>
          </div>
          {messages.map((m, i) => {
            const prior = m.role === "assistant" ? messages.slice(0, i).reverse().find((x) => x.role === "user")?.id : undefined;
            const pins = placesFor(prior).filter((p) => !p.feedback || p.lastSentAt);
            return (
              <div key={m.id} className={`${s.msg} ${m.role === "user" ? s.user : s.assistant}`}>
                {m.role === "user" ? <p>{m.text}</p> : <Formatted text={m.text} />}
                {pins.length > 0 && (
                  <div className={s.pins}>
                    {pins.map((p) => <a key={p.name} href={mapsUrl(p)} target="_blank" rel="noopener noreferrer"><MapPin size={14} /> {p.name}</a>)}
                  </div>
                )}
              </div>
            );
          })}
          {pending && <div className={`${s.msg} ${s.user}`}><p>{pending}</p></div>}
          {busy && pending && (
            <div className={`${s.msg} ${s.assistant}`} aria-label="Madison is replying">
              {stream ? <Formatted text={stream} /> : <p className={s.typing}>Madison is checking<span>.</span><span>.</span><span>.</span></p>}
            </div>
          )}
        </div>

        <div className={s.bottom}>
          {pendingActions.map((a) => (
            <ActionCard key={a.id} action={a} busy={busy} live automaticTexts={automaticTexts}
              title="Save my favorites with Madison"
              onAction={(id, ok, sms = false, email = false) => void confirm(id, ok, sms, email)} />
          ))}
          {configured === false && (
            <p className={s.notice}>Madison is taking a short break. Call or text Paul at <a href="tel:+15612557285">(561) 255-7285</a> for local tips.</p>
          )}
          {!busy && !pendingActions.length && (
            <div className={s.chips}>
              {starters.map((c) => (
                <button key={c.label} type="button" disabled={busy || configured === false} onClick={() => void send(c.text)}>{c.label}</button>
              ))}
            </div>
          )}
          {error && <p className={s.error} role="alert">{error}</p>}
          <form className={s.compose} onSubmit={(e) => { e.preventDefault(); void send(); }}>
            <label className="sr-only" htmlFor="concierge-message">Message Madison</label>
            <textarea id="concierge-message" rows={1} maxLength={2000} value={draft} disabled={busy || configured === false}
              placeholder="Ask Madison anything local…" onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void send(); } }} />
            <button type="submit" aria-label="Send" disabled={busy || !draft.trim() || configured === false}><Send size={18} /></button>
          </form>
          {!started && (
            <p className={s.fine}>Madison is an AI concierge. Chatting saves this conversation on this phone so she can remember what you like. <Link href="/privacy">Privacy</Link></p>
          )}
        </div>
      </section>
      <p className={s.footer}>A gift from <a href="https://www.pbrealestatepros.com">Paul Schafranick</a> · <a href="tel:+15612557285">(561) 255-7285</a></p>
    </div>
  );
}
