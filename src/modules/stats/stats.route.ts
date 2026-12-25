import { Router } from "express";
import { db } from "../config/db.ts";
import { requireAuth, type AuthUser } from "../auth/auth.middleware.ts";
import { scope } from "../bookings/bookings.route.ts";

export const statsRouter = Router();

statsRouter.get("/", requireAuth(), async (_req, res) => {
  const user: AuthUser = res.locals.user;
  const bookings = db.collection("bookings");
  const match = scope(user);
  const paidFilter = user.role === "admin" ? {}
    : user.role === "manager" ? { managerId: user.email } : { customerId: user.email };

  const [booking] = await bookings.aggregate([
    { $match: match },
    { $facet: {
      status: [{ $group: { _id: "$status", value: { $sum: 1 } } }],
      popular: [
        { $group: { _id: "$packageName", value: { $sum: 1 } } },
        { $sort: { value: -1 } }, { $limit: 5 },
      ],
      awaiting: [
        { $match: { status: "completed", paymentStatus: { $nin: ["paid", "refunded"] } } },
        { $group: { _id: null, count: { $sum: 1 }, amount: { $sum: "$totalPrice" } } },
      ],
      recent: [{ $sort: { createdAt: -1 } }, { $limit: 5 }],
      perManager: [
        { $group: { _id: "$managerEmail", value: { $sum: 1 } } },
        { $sort: { value: -1 } }, { $limit: 8 },
      ],
    } },
  ]).toArray();

  const monthly = await db.collection("payments").aggregate([
    { $match: { ...paidFilter, status: "paid" } },
    { $group: { _id: { $substrBytes: ["$paidAt", 0, 7] }, value: { $sum: "$amount" }, count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]).toArray();

  const totals: Record<string, number> = {};
  if (user.role !== "customer")
    totals.packages = await db.collection("packages").countDocuments({
      ...(user.role === "manager" && { managerEmail: user.email }), approvalStatus: { $ne: "archived" },
    });
  if (user.role === "admin") {
    totals.customers = await db.collection("user").countDocuments({ userRole: { $nin: ["manager", "admin"] } });
    totals.managers = await db.collection("user").countDocuments({ userRole: "manager" });
  }

  res.send({ data: {
    ...booking,
    ...totals,
    monthly: monthly.slice(-6),
    revenue: monthly.reduce((sum, m) => sum + m.value, 0),
    transactions: monthly.reduce((sum, m) => sum + m.count, 0),
  } });
});