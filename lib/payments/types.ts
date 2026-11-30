export type CheckoutLine = { productId: string; quantity: number };
export type CreateCheckoutInput = {
  orderId: string;
  amountVnd: number;
  customerId: string;
  returnUrl: string;
  cancelUrl: string;
};
export type PaymentStart = { redirectUrl: string; providerReference: string };
export type VerifiedPayment = {
  providerReference: string;
  orderId: string;
  amountVnd: number;
  currency: "VND";
  paid: boolean;
  signatureValid: true;
};

/** Providers must create server-side sessions and verify signed callbacks before orders change state. */
export interface PaymentAdapter {
  readonly provider: "vnpay" | "momo";
  createCheckout(input: CreateCheckoutInput): Promise<PaymentStart>;
  verifyCallback(rawBody: string, headers: Headers): Promise<VerifiedPayment>;
}
