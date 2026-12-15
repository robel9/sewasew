"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useEffect, useRef, useState } from "react";
import { CONTACT } from "@/lib/policies";
import { ChatIcon, CloseIcon, SendIcon, TelegramIcon, WhatsAppIcon } from "./Icons";

type Lang = "en" | "am" | "om";
interface Msg { role: "user" | "model"; text: string }

const UI: Record<Lang, { title: string; hello: string; placeholder: string; chips: string[]; human: string; beta?: string; open: string; error: string }> = {
  en: {
    title: "Sewasew assistant", open: "Ask us",
    hello: "Selam! I can help with sizes, fabrics, outfits, shipping and payment. What are you looking for?",
    placeholder: "Ask about sizes, shipping…", human: "Talk to a person:",
    chips: ["What should I wear to a wedding?", "Do you ship to the US?", "How do I find my size?", "Gift under $50"],
    error: "Sorry, I could not answer just now. Please try again or contact our team.",
  },
  am: {
    title: "የሰዋሰው ረዳት", open: "ይጠይቁን",
    hello: "ሰላም! ስለ መጠን፣ ጨርቅ፣ አለባበስ፣ ማጓጓዣ እና ክፍያ ልረዳዎ እችላለሁ። ምን ይፈልጋሉ?",
    placeholder: "ጥያቄዎን ይጻፉ…", human: "ከሰው ጋር ይነጋገሩ:",
    chips: ["ለሠርግ ምን ልልበስ?", "ወደ አሜሪካ ትልካላችሁ?", "መጠኔን እንዴት ላውቅ?"],
    error: "ይቅርታ፣ አሁን መመለስ አልቻልኩም። እባክዎ እንደገና ይሞክሩ።",
  },
  om: {
    title: "Gargaaraa Sewasew", open: "Nu gaafadhaa", beta: "Beta",
    hello: "Akkam! Waa'ee safara, huccuu, ergaa fi kaffaltii si gargaaruu nan danda'a. Maal barbaaddu?",
    placeholder: "Gaaffii kee barreessi…", human: "Nama waliin dubbadhu:",
    chips: ["Cidhaaf maal uffadhu?", "Ameerikaatti ni ergituu?", "Safara koo akkamitti beeka?"],
    error: "Dhiifama, amma deebisuu hin dandeenye. Irra deebi'ii yaali.",
  },
};

function renderText(text: string) {
  // [label](/path) links and bare /products/slug paths become in-site links
  const parts = text.split(/(\[[^\]]+\]\(\/[^)\s]+\)|\/(?:products|looks|collections|craft)\/[a-z0-9-]+)/g);
  return parts.map((part, i) => {
    const md = part.match(/^\[([^\]]+)\]\((\/[^)\s]+)\)$/);
    if (md) return <Link key={i} href={md[2]}>{md[1]}</Link>;
    if (/^\/(products|looks|collections|craft)\//.test(part)) return <Link key={i} href={part}>{part}</Link>;
    return <Fragment key={i}>{part.replace(/\*\*/g, "")}</Fragment>;
  });
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState<Lang>("en");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  // On phones the buttons step aside while a section marked data-fab-clear (the home
  // hero, whose caption sits where they float) fills the screen.
  const path = usePathname();
  const [away, setAway] = useState(false);
  useEffect(() => {
    const el = document.querySelector("[data-fab-clear]");
    if (!el) { setAway(false); return; }
    const phone = window.matchMedia("(max-width: 900px)");
    const io = new IntersectionObserver(([e]) => setAway(phone.matches && e.intersectionRatio >= 0.2), { threshold: [0, 0.2, 0.5, 1] });
    io.observe(el);
    return () => io.disconnect();
  }, [path]);

  useEffect(() => {
    const saved = localStorage.getItem("sw-chat-lang") as Lang | null;
    const nav = navigator.language.slice(0, 2);
    setLang(saved ?? (nav === "am" ? "am" : nav === "om" ? "om" : "en"));
  }, []);
  useEffect(() => { body.current?.scrollTo({ top: body.current.scrollHeight, behavior: "smooth" }); }, [msgs, busy, open]);

  const t = UI[lang];

  async function send(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    const next: Msg[] = [...msgs, { role: "user", text: q }];
    setMsgs(next);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lang, messages: next.slice(-12) }) });
      const data = await res.json();
      setMsgs([...next, { role: "model", text: data.reply ?? t.error }]);
    } catch {
      setMsgs([...next, { role: "model", text: t.error }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {open && (
        <div className={`chat-panel ${lang === "am" ? "ethiopic" : ""}`} role="dialog" aria-label={t.title}>
          <div className="chat-head">
            <div>
              <div style={{ fontWeight: 600 }}>{t.title} {t.beta && <span className="pill" style={{ color: "var(--ink)" }}>{t.beta}</span>}</div>
              <div style={{ fontSize: 11, opacity: 0.7 }}>AI assistant · answers from Sewasew's catalogue and policies</div>
            </div>
            <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <select value={lang} aria-label="Language" onChange={(e) => { const l = e.target.value as Lang; setLang(l); localStorage.setItem("sw-chat-lang", l); }}>
                <option value="en">English</option>
                <option value="am">አማርኛ</option>
                <option value="om">Afaan Oromoo</option>
              </select>
              <button className="icon-btn" style={{ color: "#fff" }} aria-label="Close chat" onClick={() => setOpen(false)}><CloseIcon size={18} /></button>
            </div>
          </div>
          <div className="chat-body" ref={body} aria-live="polite">
            <div className="msg bot">{t.hello}</div>
            {msgs.length === 0 && (
              <div className="chat-chips">
                {t.chips.map((c) => (<button key={c} onClick={() => send(c)}>{c}</button>))}
              </div>
            )}
            {msgs.map((m, i) => (
              <div key={i} className={`msg ${m.role === "user" ? "me" : "bot"}`}>{renderText(m.text)}</div>
            ))}
            {busy && <div className="msg bot" aria-label="Typing">…</div>}
          </div>
          <div className="chat-handoff">
            {t.human}
            <a href={CONTACT.whatsapp} target="_blank" rel="noreferrer">WhatsApp</a>
            <a href={CONTACT.telegram} target="_blank" rel="noreferrer">Telegram</a>
            <a href={`mailto:${CONTACT.email}`}>Email</a>
          </div>
          <form className="chat-foot" onSubmit={(e) => { e.preventDefault(); send(input); }}>
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={t.placeholder} aria-label="Message" maxLength={500} />
            <button className="btn btn-sm" style={{ height: 40, width: 44, padding: 0 }} aria-label="Send" disabled={busy}><SendIcon size={18} /></button>
          </form>
        </div>
      )}
      <aside className={`fab-stack${away && !open ? " away" : ""}`} aria-label="Chat with Sewasew">
        {!open && (
          <>
            <a className="fab-round tg" href={CONTACT.telegram} target="_blank" rel="noreferrer" aria-label="Chat with Sewasew on Telegram">
              <TelegramIcon size={22} /><span className="fab-tip">Chat on Telegram</span>
            </a>
            <a className="fab-round wa" href={CONTACT.whatsapp} target="_blank" rel="noreferrer" aria-label="Chat with Sewasew on WhatsApp">
              <WhatsAppIcon size={24} /><span className="fab-tip">Chat on WhatsApp</span>
            </a>
          </>
        )}
        <button className="chat-fab" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={open ? "Close the assistant" : t.open}>
          {open ? <CloseIcon size={18} /> : <ChatIcon size={18} />} <span className="fab-label">{open ? "Close" : t.open}</span>
        </button>
      </aside>
    </>
  );
}
