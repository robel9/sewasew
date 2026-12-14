import "server-only";
import type { PaymentProvider } from "./types";

// Used when no CHAPA_SECRET_KEY is set: completes the order without charging,
// so the full flow can be reviewed on staging before the gateway is approved.
export const demo: PaymentProvider = {
  id: "demo",
  async start(_order, { returnUrl }) {
    return { redirectUrl: returnUrl };
  },
  async verify() {
    return "paid";
  },
};
