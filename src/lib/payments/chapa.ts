import "server-only";
import type { PaymentProvider } from "./types";

// Chapa: https://developer.chapa.co — card data stays on Chapa's hosted page.
const API = "https://api.chapa.co/v1";

export function chapa(secret: string): PaymentProvider {
  const headers = { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" };
  return {
    id: "chapa",
    async start(order, { returnUrl, callbackUrl }) {
      const [first, ...rest] = order.name.trim().split(/\s+/);
      const res = await fetch(`${API}/transaction/initialize`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          amount: order.chargeAmount.toFixed(2),
          currency: order.chargeCurrency,
          email: order.email,
          first_name: first || "Customer",
          last_name: rest.join(" ") || "-",
          phone_number: order.phone || undefined,
          tx_ref: order.ref,
          callback_url: callbackUrl,
          return_url: returnUrl,
          customization: { title: "Sewasew Design", description: `Order ${order.ref}`.slice(0, 50) },
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.status !== "success") throw new Error(data.message ? JSON.stringify(data.message) : `Chapa error ${res.status}`);
      return { redirectUrl: data.data.checkout_url };
    },
    async verify(ref) {
      const res = await fetch(`${API}/transaction/verify/${encodeURIComponent(ref)}`, { headers });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return "pending";
      const s = data?.data?.status;
      return s === "success" ? "paid" : s === "failed" ? "failed" : "pending";
    },
  };
}
