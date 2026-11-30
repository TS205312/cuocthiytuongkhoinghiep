import { NextResponse } from "next/server";
import { serviceSupabase } from "@/lib/supabase/server";
import { searchParamsToVnpay, verifyVnpay } from "@/lib/payments/vnpay";
export const runtime = "nodejs";
const reply = (RspCode: string, Message: string) =>
  NextResponse.json({ RspCode, Message });
export async function GET(request: Request) {
  const secret = process.env.VNPAY_HASH_SECRET;
  if (!secret) return reply("99", "Merchant configuration error");
  const fields = searchParamsToVnpay(new URL(request.url).searchParams);
  if (!verifyVnpay(fields, secret)) return reply("97", "Invalid signature");
  const service = serviceSupabase();
  if (!service) return reply("99", "Merchant configuration error");
  if (
    fields.vnp_TmnCode !== process.env.VNPAY_TMN_CODE ||
    fields.vnp_CurrCode !== "VND"
  )
    return reply("97", "Invalid merchant or currency");
  const amount = Number(fields.vnp_Amount);
  if (
    !Number.isSafeInteger(amount) ||
    amount % 100 !== 0 ||
    !fields.vnp_TxnRef ||
    !fields.vnp_TransactionNo
  )
    return reply("99", "Invalid request");
  const paid =
    fields.vnp_ResponseCode === "00" && fields.vnp_TransactionStatus === "00";
  const { data, error } = await service.rpc("apply_vnpay_result", {
    merchant_ref: fields.vnp_TxnRef,
    paid_amount: amount / 100,
    succeeded: paid,
    transaction_ref: fields.vnp_TransactionNo,
    payload: fields,
  });
  if (error) return reply("99", "Unable to update order");
  if (data === "ORDER_NOT_FOUND") return reply("01", "Order not found");
  if (data === "INVALID_AMOUNT") return reply("04", "Invalid amount");
  if (data === "ORDER_EXPIRED") return reply("02", "Order expired");
  if (
    data === "CONFIRMED" ||
    data === "ALREADY_CONFIRMED" ||
    data === "PAYMENT_FAILED"
  )
    return reply("00", "Confirm Success");
  return reply("99", "Unable to update order");
}
