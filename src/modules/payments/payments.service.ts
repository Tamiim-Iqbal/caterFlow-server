import { db } from "../config/db.ts";
import { HttpError, oid } from "../config/utils.ts";
import { notify } from "../notifications/notifications.route.ts";
import { paymentsCollection } from "./payments.model.ts";

// Stripe REST API, extra SDK lagbe na
export const stripe = async (path: string, params?: Record<string, string>, key?: string) => {
  if (!process.env.STRIPE_SECRET_KEY) throw new HttpError(500, "Stripe key is missing");
  const res = await fetch(`https://api.stripe.com/v1/${path}`, {
    method: params ? "POST" : "GET",
    headers: {
      Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
      ...(key && { "Idempotency-Key": key }),
    },
    body: params && new URLSearchParams(params),
  });
  const data: any = await res.json();
  if (!res.ok) throw new HttpError(502, data.error?.message ?? "Payment gateway error");
  return data;
};

// Stripe theke verify korar por-i shudhu paid hobe
export const settle = async (bookingId: string) => {
  const payment = await paymentsCollection.findOne({ bookingId });
  if (!payment?.gatewaySessionId) return null;
  if (payment.status !== "pending") return { status: payment.status, url: undefined };

  // onno sandbox/key er purano session hole expired dhore notun session hobe
const session = await stripe(`checkout/sessions/${payment.gatewaySessionId}`).catch((error: Error) => {
  if (!error.message.startsWith("No such checkout.session")) throw error;
  return { status: "expired" };
});
  const paid = session.payment_status === "paid" && session.amount_total === payment.amount * 100;
  const status = paid ? "paid" : session.status === "expired" ? "failed" : "pending";

  if (status !== "pending") {
    const now = new Date().toISOString();
    const result = await paymentsCollection.updateOne(
      { bookingId, status: "pending" },
      { $set: { status, updatedAt: now, ...(paid && { paidAt: now, paymentIntent: session.payment_intent }) } },
    );
    await db.collection("bookings").updateOne({ _id: oid(bookingId) }, { $set: { paymentStatus: status } });
    // duibar verify holeo notification ekbar
    if (paid && result.modifiedCount) {
      await notify(payment.customerId, `Payment of ৳${payment.amount} for ${payment.packageName} was successful`);
      await notify(payment.managerId, `${payment.customerName} paid ৳${payment.amount} for ${payment.packageName}`);
    }
  }
  return { status, url: session.status === "open" ? (session.url as string) : undefined };
};