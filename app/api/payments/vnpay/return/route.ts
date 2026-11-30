import { NextResponse } from "next/server";
import { searchParamsToVnpay, verifyVnpay } from "@/lib/payments/vnpay";
export const runtime = "nodejs";
export async function GET(request: Request) {
  const url = new URL(request.url),
    appUrl = process.env.NEXT_PUBLIC_APP_URL ?? url.origin,
    fields = searchParamsToVnpay(url.searchParams),
    valid =
      verifyVnpay(fields, process.env.VNPAY_HASH_SECRET ?? "") &&
      fields.vnp_TmnCode === process.env.VNPAY_TMN_CODE &&
      fields.vnp_CurrCode === "VND";
  const status =
    valid &&
    fields.vnp_ResponseCode === "00" &&
    fields.vnp_TransactionStatus === "00"
      ? "processing"
      : "failed";
  const destination = new URL("/", appUrl);
  destination.searchParams.set("payment", status);
  if (valid && fields.vnp_TxnRef)
    destination.searchParams.set("ref", fields.vnp_TxnRef);
  return NextResponse.redirect(destination, 303);
}
