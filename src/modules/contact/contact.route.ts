import { Router } from "express";
import { db } from "../config/db.ts";
import { HttpError, text } from "../config/utils.ts";

export const contactRouter = Router();

contactRouter.post("/", async (req, res) => {
  const email = text(req.body?.email, "Email", 200);
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new HttpError(400, "Enter a valid email");
  await db.collection("messages").insertOne({
    email,
    name: text(req.body?.name, "Name", 100),
    message: text(req.body?.message, "Message", 1000),
    createdAt: new Date().toISOString(),
  });
  res.status(201).send({ data: true });
});