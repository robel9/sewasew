import "server-only";
import { chapa } from "./chapa";
import { demo } from "./demo";
import type { PaymentProvider } from "./types";

export function paymentProvider(): PaymentProvider {
  const key = process.env.CHAPA_SECRET_KEY;
  return key ? chapa(key) : demo;
}
