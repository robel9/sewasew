import { DESIGN_STEPS, ORDER_STEPS, statusLabel, type DesignRequest, type ShopOrder } from "@/lib/types";
import { CheckIcon } from "./Icons";

const fmt = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
export const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export function StatusPill({ status }: { status: string }) {
  const tone = status === "delivered" ? "ok" : ["cancelled", "declined", "failed"].includes(status) ? "bad" : status === "quoted" ? "dark" : "warn";
  return <span className={`pill ${tone}`}>{statusLabel(status)}</span>;
}

export function PaymentPill({ payment }: { payment: ShopOrder["payment"] }) {
  const map = { paid: ["ok", "Paid"], pending: ["warn", "Awaiting payment"], failed: ["bad", "Payment failed"], cod: ["warn", "Cash on delivery"] } as const;
  const [tone, label] = map[payment];
  return <span className={`pill ${tone}`}>{label}</span>;
}

/** The delivery timeline for a shop order or a design request. */
export function Timeline({ item }: { item: ShopOrder | DesignRequest }) {
  const steps: { id: string; label: string; hint: string }[] = item.kind === "order" ? ORDER_STEPS : DESIGN_STEPS;
  const stopped = item.status === "cancelled" || item.status === "declined";
  // When stopped, show progress up to the last step actually reached.
  const reached = stopped
    ? Math.max(...item.history.map((h) => steps.findIndex((s) => s.id === h.status)), 0)
    : steps.findIndex((s) => s.id === item.status);
  const when = (id: string) => [...item.history].reverse().find((h) => h.status === id);

  return (
    <ol className="timeline">
      {steps.map((s, i) => {
        const ev = when(s.id);
        const state = i < reached || (stopped && i === reached) ? "done" : i === reached ? "done current" : "todo";
        if (stopped && i > reached) return null;
        return (
          <li key={s.id} className={state}>
            <span className="dot">{state.startsWith("done") ? <CheckIcon size={13} /> : i + 1}</span>
            <div>
              <div className="t-title">{s.label}</div>
              {ev && <div className="t-meta">{fmt(ev.at)}{ev.note ? ` · ${ev.note}` : ""}</div>}
              {state === "done current" && <div className="small muted" style={{ marginTop: 2 }}>{s.hint}</div>}
            </div>
          </li>
        );
      })}
      {stopped && (
        <li className="done current">
          <span className="dot" style={{ background: "var(--sale)", borderColor: "var(--sale)", color: "#fff" }}>×</span>
          <div>
            <div className="t-title">{statusLabel(item.status)}</div>
            {when(item.status) && <div className="t-meta">{fmt(when(item.status)!.at)}{when(item.status)!.note ? ` · ${when(item.status)!.note}` : ""}</div>}
          </div>
        </li>
      )}
    </ol>
  );
}

export function ShipmentBox({ item }: { item: ShopOrder | DesignRequest }) {
  if (!item.shipment) return null;
  const s = item.shipment;
  return (
    <div className="notice" style={{ display: "grid", gap: 4 }}>
      <b>{s.carrier} · {s.number}</b>
      {s.url ? <a className="u" href={s.url} target="_blank" rel="noreferrer">Track with {s.carrier}</a> : <span className="small">Use this number on the {s.carrier} website.</span>}
    </div>
  );
}
