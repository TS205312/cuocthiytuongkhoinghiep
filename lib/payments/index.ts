import type { PaymentAdapter } from "./types";

/** No payment provider is registered until credentials and a verified callback implementation exist. */
export function getPaymentAdapter(): PaymentAdapter | null {
  return null;
}
