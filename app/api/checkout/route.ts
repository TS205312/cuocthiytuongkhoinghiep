import { NextResponse } from "next/server";
import { serviceSupabase, userSupabase } from "@/lib/supabase/server";
import { createVnpayUrl } from "@/lib/payments/vnpay";

export const runtime = "nodejs";
function sameOrigin(request: Request) {
  const origin = request.headers.get("origin"),
    host =
      request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
const errorMessage = (message: string) =>
  message.includes("insufficient_stock")
    ? "Sản phẩm không đủ tồn kho."
    : message.includes("product_unavailable")
      ? "Sản phẩm đã ngừng bán."
      : message.includes("invalid_shipping_address")
        ? "Thông tin giao hàng chưa hợp lệ."
        : message.includes("authentication_required")
          ? "Vui lòng đăng nhập trước khi đặt hàng."
          : "Không thể tạo đơn hàng. Vui lòng thử lại.";
export async function POST(request: Request) {
  if (!sameOrigin(request))
    return NextResponse.json(
      { error: "Cross-origin request rejected." },
      { status: 403 },
    );
  const tmn = process.env.VNPAY_TMN_CODE,
    secret = process.env.VNPAY_HASH_SECRET,
    appUrl = process.env.NEXT_PUBLIC_APP_URL;
  if (!tmn || !secret || !appUrl)
    return NextResponse.json(
      {
        error:
          "Chưa cấu hình Supabase và thông tin VNPay sandbox. Đơn hàng chưa được tạo.",
      },
      { status: 503 },
    );
  const supabase = await userSupabase();
  if (!supabase)
    return NextResponse.json(
      { error: "Supabase chưa được cấu hình. Đơn hàng chưa được tạo." },
      { status: 503 },
    );
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user)
    return NextResponse.json(
      { error: "Vui lòng đăng nhập trước khi thanh toán." },
      { status: 401 },
    );
  const body = (await request.json().catch(() => null)) as {
    shippingAddress?: unknown;
  } | null;
  if (
    !body ||
    !body.shippingAddress ||
    typeof body.shippingAddress !== "object"
  )
    return NextResponse.json(
      { error: "Shipping address is invalid." },
      { status: 400 },
    );
  const checkoutDb = serviceSupabase();
  if (!checkoutDb)
    return NextResponse.json(
      { error: "Server checkout credentials are not configured." },
      { status: 503 },
    );
  const { data, error } = await checkoutDb.rpc("checkout_my_cart", {
    target_customer: user.id,
    address: body.shippingAddress,
  });
  if (error || !data?.[0])
    return NextResponse.json(
      { error: errorMessage(error?.message ?? "") },
      {
        status: error?.message.includes("authentication_required") ? 401 : 400,
      },
    );
  const order = data[0] as {
    order_id: string;
    merchant_reference: string;
    amount_vnd: number;
    expires_at: string;
  };
  try {
    const redirectUrl = createVnpayUrl(
      {
        reference: order.merchant_reference,
        amountVnd: Number(order.amount_vnd),
        orderInfo: `Thanh toan don hang ${order.merchant_reference}`,
        ipAddress:
          request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
          "127.0.0.1",
        returnUrl: `${appUrl.replace(/\/$/, "")}/api/payments/vnpay/return`,
      },
      {
        tmnCode: tmn,
        hashSecret: secret,
        paymentUrl: process.env.VNPAY_PAYMENT_URL,
      },
    );
    return NextResponse.json({
      orderId: order.order_id,
      amountVnd: order.amount_vnd,
      redirectUrl,
    });
  } catch {
    await supabase.rpc("cancel_marketplace_order", {
      target_order: order.order_id,
    });
    return NextResponse.json(
      {
        error:
          "Không thể khởi tạo thanh toán. Đơn hàng đã hủy và tồn kho được hoàn lại.",
      },
      { status: 503 },
    );
  }
}
