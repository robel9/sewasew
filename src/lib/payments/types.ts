import type { Order } from "../orders";

/** A payment provider. Swap or add one without touching checkout pages. */
export interface PaymentProvider {
  id: string;
  /** Start a payment; return a URL to send the customer to. */
  start(order: Order, urls: { returnUrl: string; callbackUrl: string }): Promise<{ redirectUrl: string }>;
  /** Ask the provider whether the payment for this reference succeeded. */
  verify(ref: string): Promise<"paid" | "pending" | "failed">;
}
