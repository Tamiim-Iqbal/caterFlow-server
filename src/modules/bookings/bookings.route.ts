import { Router } from "express";
import type { Filter, Document } from "mongodb";
import { db } from "../config/db.ts";
import { requireAuth, type AuthUser } from "../auth/auth.middleware.ts";
import { notify } from "../notifications/notifications.route.ts";
import packageService from "../packages/packages.service.ts";
import { HttpError, escapeRegex, oid, text, today } from "../config/utils.ts";

export const bookingsRouter = Router();
const bookings = db.collection("bookings");

// je role, shudhu tar nijer data
export const scope = (user: AuthUser): Filter<Document> =>
  user.role === "admin" ? {}
  : user.role === "manager" ? { managerEmail: user.email }
  : { customerEmail: user.email };

const findOwned = async (id: unknown, user: AuthUser) => {
  const booking = await bookings.findOne({ _id: oid(id), ...scope(user) });
  if (!booking) throw new HttpError(404, "Booking not found");
  return booking;
};

bookingsRouter.post("/", requireAuth("customer"), async (req, res) => {
  const user: AuthUser = res.locals.user;
  const body = req.body ?? {};
  const pkg = await packageService.loadPackageById(String(body.packageId));
  if (!pkg) throw new HttpError(404, "Package not found");

  // phone request theke na, profile theke ney, tai bodlano jabe na
  const profile = await db.collection("user").findOne({ _id: oid(user.id) });
  const phone = String(profile?.phone ?? "").trim();
  if (!/^(\+?88)?01[3-9]\d{8}$/.test(phone)) throw new HttpError(400, "Add a valid phone number in your profile first");
  const eventDate = String(body.eventDate ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(eventDate) || eventDate < today())
    throw new HttpError(400, "Choose today or a future date");
  const guests = Number(body.guests);
  if (!Number.isInteger(guests) || guests < pkg.minGuests || guests > 10000)
    throw new HttpError(400, `Guests must be at least ${pkg.minGuests}`);

  const result = await bookings.insertOne({
    packageId: String(pkg._id),
    packageName: pkg.name,
    businessName: pkg.businessName,
    managerEmail: pkg.managerEmail,
    customerName: user.name,
    customerEmail: user.email,
    phone,
    eventType: pkg.category,
    eventDate,
    venue: text(body.venue, "Venue", 300),
    note: String(body.note ?? "").slice(0, 1000),
    guests,
    // snapshot: package pore bodlaleo booking er history thik thake
    pricePerPerson: pkg.pricePerPerson,
    menuItems: pkg.menuItems,
    totalPrice: guests * pkg.pricePerPerson,
    status: "pending",
    paymentStatus: "unpaid",
    createdAt: new Date().toISOString(),
  });
  await notify(pkg.managerEmail, `New booking request for ${pkg.name} from ${user.name}`);
  res.status(201).send({ data: { id: result.insertedId } });
});

bookingsRouter.get("/", requireAuth(), async (req, res) => {
  const { search, status, payment, date, manager } = req.query;
  const user: AuthUser = res.locals.user;
  const filter: Filter<Document> = { ...scope(user) };
  if (search) filter.customerName = { $regex: escapeRegex(search), $options: "i" };
  if (status) filter.status = { $in: String(status).split(",") };
  if (payment) filter.paymentStatus = String(payment);
  if (date) filter.eventDate = String(date);
  if (manager && user.role === "admin") filter.managerEmail = String(manager);
  res.send({ data: await bookings.find(filter).sort({ createdAt: -1 }).limit(500).toArray() });
});

bookingsRouter.get("/:id", requireAuth(), async (req, res) => {
  res.send({ data: await findOwned(req.params.id, res.locals.user) });
});

const transitions: Record<string, string[]> = {
  pending: ["confirmed", "rejected"],
  confirmed: ["preparation"],
  preparation: ["in_progress"],
  in_progress: ["completed"],
};

bookingsRouter.patch("/:id/status", requireAuth("manager"), async (req, res) => {
  const booking = await findOwned(req.params.id, res.locals.user);
  const status = String(req.body?.status);
  if (!transitions[booking.status]?.includes(status))
    throw new HttpError(409, "This status change is not allowed");
  if (status === "completed" && booking.eventDate > today())
    throw new HttpError(409, "The event date has not arrived yet");
  const result = await bookings.updateOne({ _id: booking._id, status: booking.status }, { $set: { status } });
  if (!result.modifiedCount) throw new HttpError(409, "Booking changed. Refresh and try again");
  await notify(booking.customerEmail, `Your ${booking.packageName} booking is now ${status.replace("_", " ")}`);
  res.send({ data: { status } });
});

bookingsRouter.patch("/:id/cancel", requireAuth("customer", "admin"), async (req, res) => {
  const user: AuthUser = res.locals.user;
  const booking = await findOwned(req.params.id, user);
  // customer: shudhu pending. admin: fraud booking, paid na hole
  if (user.role === "customer" ? booking.status !== "pending" : booking.paymentStatus === "paid")
    throw new HttpError(409, "This booking cannot be cancelled");
  await bookings.updateOne({ _id: booking._id }, { $set: { status: "cancelled" } });
  res.send({ data: true });
});

bookingsRouter.patch("/:id/issue", requireAuth("customer", "admin"), async (req, res) => {
  const user: AuthUser = res.locals.user;
  const booking = await findOwned(req.params.id, user);
  const update = user.role === "admin"
    ? { $unset: { issue: "" } }
    : { $set: { issue: text(req.body?.issue, "Issue", 500) } };
  await bookings.updateOne({ _id: booking._id }, update);
  res.send({ data: true });
});

bookingsRouter.post("/:id/review", requireAuth("customer"), async (req, res) => {
  const user: AuthUser = res.locals.user;
  const booking = await findOwned(req.params.id, user);
  const rating = Number(req.body?.rating);
  if (booking.paymentStatus !== "paid") throw new HttpError(409, "Pay first to leave a review");
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new HttpError(400, "Rate from 1 to 5");
  const review = text(req.body?.text, "Review", 500);
  const claimed = await bookings.updateOne({ _id: booking._id, reviewed: { $ne: true } }, { $set: { reviewed: true } });
  if (!claimed.modifiedCount) throw new HttpError(409, "You already reviewed this booking");
  await db.collection("testimonials").insertOne({
    name: user.name, email: user.email, event: booking.eventType ?? booking.packageName, rating, text: review,
  });
  res.status(201).send({ data: true });
});