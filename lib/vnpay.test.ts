import { describe, expect, it } from "vitest";
import {
  createVnpayUrl,
  searchParamsToVnpay,
  signVnpay,
  verifyVnpay,
} from "./payments/vnpay";

describe("VNPay sandbox signing", () => {
  const secret = "test-only-secret";
  it("creates a signed sandbox payment URL and uses minor currency units", () => {
    const url = createVnpayUrl(
      {
        reference: "CV012345",
        amountVnd: 123000,
        orderInfo: "CHAM VIET ORDER",
        ipAddress: "127.0.0.1",
        returnUrl: "https://example.test/api/payments/vnpay/return",
        now: new Date("2026-11-30T04:00:00Z"),
      },
      { tmnCode: "TESTCODE", hashSecret: secret },
    );
    const parsed = new URL(url);
    expect(parsed.origin + parsed.pathname).toBe(
      "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html",
    );
    expect(parsed.searchParams.get("vnp_Amount")).toBe("12300000");
    expect(parsed.searchParams.get("vnp_TxnRef")).toBe("CV012345");
    expect(parsed.searchParams.get("vnp_CreateDate")).toBe("30112026110000");
    expect(parsed.searchParams.get("vnp_ExpireDate")).toBe("30112026112000");
    expect(verifyVnpay(searchParamsToVnpay(parsed.searchParams), secret)).toBe(
      true,
    );
  });
  it("rejects tampered callback data and ignores the optional hash type", () => {
    const fields = {
      vnp_Amount: "10000",
      vnp_TxnRef: "CVABC",
      vnp_SecureHashType: "HmacSHA512",
    };
    const signed = {
      ...fields,
      vnp_SecureHash: signVnpay(
        { vnp_Amount: fields.vnp_Amount, vnp_TxnRef: fields.vnp_TxnRef },
        secret,
      ),
    };
    expect(verifyVnpay(signed, secret)).toBe(true);
    expect(verifyVnpay({ ...signed, vnp_Amount: "20000" }, secret)).toBe(false);
  });
});
