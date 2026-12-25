import { Router } from "express";
import { db } from "../config/db.ts";
import { requireAuth, type AuthUser } from "../auth/auth.middleware.ts";
import { HttpError, oid } from "../config/utils.ts";
import { paymentsCollection } from "./payments.model.ts";
import { settle, stripe } from "./payments.service.ts";

export const paymentsRouter = Router();
const bookings = db.collection("bookings");

const ownBooking = async (id: unknown, user: AuthUser) => {
  const booking = await bookings.findOne({ _id: oid(id), customerEmail: user.email });
  if (!booking) throw new HttpError(404, "Booking not found");
  return booking;
};

paymentsRouter.get("/", requireAuth(), async (_req, res) => {
  const user: AuthUser = res.locals.user;
  const filter = user.role === "admin" ? {}
    : user.role === "manager" ? { managerId: user.email } : { customerId: user.email };
  res.send({ data: await paymentsCollection.find(filter).sort({ createdAt: -1 }).limit(500).toArray() });
});

paymentsRouter.post("/checkout", requireAuth("customer"), async (req, res) => {
  const user: AuthUser = res.locals.user;
  const booking = await ownBooking(req.body?.bookingId, user);
  const bookingId = String(booking._id);
  if (booking.status !== "completed") throw new HttpError(409, "Payment opens after the event is completed");
  if (["paid", "refunded"].includes(booking.paymentStatus)) throw new HttpError(409, "This booking is already paid");

  const previous = await settle(bookingId);
  if (previous?.status === "paid" || previous?.status === "refunded")
    throw new HttpError(409, "This booking is already paid");
  if (previous?.url) return void res.send({ data: { url: previous.url } });

  const old = await paymentsCollection.findOne({ bookingId });
  const attempt = (old?.attempt ?? 0) + 1;
  const transactionId = `TXN-${bookingId}-${attempt}`;
  const back = `${process.env.CLIENT_URL ?? "http://localhost:3000"}/dashboard/customer/bookings/${bookingId}`;

  // amount shob shomoy DB theke, frontend theke na
  const session = await stripe("checkout/sessions", {
    mode: "payment",
    customer_email: user.email,
    success_url: `${back}?payment=success`,
    cancel_url: back,
    client_reference_id: transactionId,
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": "bdt",
    "line_items[0][price_data][unit_amount]": String(booking.totalPrice * 100),
    "line_items[0][price_data][product_data][name]": booking.packageName,
  }, transactionId);

  const now = new Date().toISOString();
  await paymentsCollection.updateOne({ bookingId }, {
    $set: {
      customerId: user.email, customerName: user.name, managerId: booking.managerEmail,
      packageName: booking.packageName, amount: booking.totalPrice, currency: "BDT",
      paymentMethod: "stripe", transactionId, gatewaySessionId: session.id,
      status: "pending", attempt, updatedAt: now,
    },
    $setOnInsert: { createdAt: now },
  }, { upsert: true });
  await bookings.updateOne({ _id: booking._id }, { $set: { paymentStatus: "pending" } });
  res.send({ data: { url: session.url } });
});

paymentsRouter.post("/verify", requireAuth("customer"), async (req, res) => {
  const booking = await ownBooking(req.body?.bookingId, res.locals.user);
  res.send({ data: await settle(String(booking._id)) });
});

paymentsRouter.post("/:id/refund", requireAuth("admin"), async (req, res) => {
  const payment = await paymentsCollection.findOne({ _id: oid(req.params.id) });
  if (!payment || payment.status !== "paid" || !payment.paymentIntent)
    throw new HttpError(409, "Only paid transactions can be refunded");
  await stripe("refunds", { payment_intent: payment.paymentIntent }, `refund-${payment.transactionId}`);
  await paymentsCollection.updateOne({ _id: payment._id }, { $set: { status: "refunded" } });
  await bookings.updateOne({ _id: oid(payment.bookingId) }, { $set: { paymentStatus: "refunded" } });
  res.send({ data: true });
});