import { createHmac, timingSafeEqual } from "node:crypto";

export type VnpayFields = Record<string, string>;
const encode = (value: string) =>
  encodeURIComponent(value).replace(/%20/g, "+");
function canonical(fields: VnpayFields) {
  return Object.keys(fields)
    .sort()
    .map((key) => `${encode(key)}=${encode(fields[key])}`)
    .join("&");
}
export function signVnpay(fields: VnpayFields, secret: string) {
  return createHmac("sha512", secret)
    .update(canonical(fields), "utf8")
    .digest("hex");
}
export function verifyVnpay(fields: VnpayFields, secret: string) {
  const provided = fields.vnp_SecureHash;
  if (!provided || !/^[a-f\d]{128}$/i.test(provided)) return false;
  const clean = { ...fields };
  delete clean.vnp_SecureHash;
  delete clean.vnp_SecureHashType;
  const expected = Buffer.from(signVnpay(clean, secret), "hex"),
    actual = Buffer.from(provided, "hex");
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
function dateVnpay(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  })
    .format(date)
    .replaceAll("/", "")
    .replace(", ", "")
    .replaceAll(":", "")
    .replaceAll(" ", "");
}
export function createVnpayUrl(
  input: {
    reference: string;
    amountVnd: number;
    orderInfo: string;
    ipAddress: string;
    returnUrl: string;
    now?: Date;
  },
  config: { tmnCode: string; hashSecret: string; paymentUrl?: string },
) {
  if (
    !Number.isSafeInteger(input.amountVnd) ||
    input.amountVnd < 1 ||
    !Number.isSafeInteger(input.amountVnd * 100)
  )
    throw new Error("Invalid VND amount");
  const now = input.now ?? new Date();
  const expires = new Date(now.getTime() + 20 * 60_000);
  const fields: VnpayFields = {
    vnp_Version: "2.1.0",
    vnp_Command: "pay",
    vnp_TmnCode: config.tmnCode,
    vnp_Amount: String(input.amountVnd * 100),
    vnp_CurrCode: "VND",
    vnp_TxnRef: input.reference,
    vnp_OrderInfo: input.orderInfo.slice(0, 240),
    vnp_OrderType: "other",
    vnp_Locale: "vn",
    vnp_ReturnUrl: input.returnUrl,
    vnp_IpAddr: input.ipAddress,
    vnp_CreateDate: dateVnpay(now),
    vnp_ExpireDate: dateVnpay(expires),
  };
  const query = canonical(fields);
  const hash = signVnpay(fields, config.hashSecret);
  return `${config.paymentUrl ?? "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html"}?${query}&vnp_SecureHash=${hash}`;
}
export function searchParamsToVnpay(params: URLSearchParams): VnpayFields {
  const values: VnpayFields = {};
  for (const [key, value] of params) {
    if (key.startsWith("vnp_")) values[key] = value;
  }
  return values;
}
