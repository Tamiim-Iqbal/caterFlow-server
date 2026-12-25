import { Router } from "express";
import { db } from "../config/db.ts";
import { requireAuth } from "../auth/auth.middleware.ts";

const notifications = db.collection("notifications");
export const notificationsRouter = Router();

export const notify = (email: string, message: string) =>
  notifications.insertOne({ email, message, read: false, createdAt: new Date().toISOString() });

notificationsRouter.get("/", requireAuth(), async (_req, res) => {
  const data = await notifications.find({ email: res.locals.user.email }).sort({ createdAt: -1 }).limit(20).toArray();
  res.send({ data });
});

notificationsRouter.patch("/read", requireAuth(), async (_req, res) => {
  await notifications.updateMany({ email: res.locals.user.email, read: false }, { $set: { read: true } });
  res.send({ data: true });
});