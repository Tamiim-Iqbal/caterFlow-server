import { Router } from "express";
import { requireAuth, type AuthUser } from "../auth/auth.middleware.ts";
import { paymentsCollection } from "./payments.model.ts";

export const paymentsRouter = Router();

paymentsRouter.get("/", requireAuth(), async (_req, res) => {
  const user: AuthUser = res.locals.user;
  const filter = user.role === "admin" ? {}
    : user.role === "manager" ? { managerId: user.email } : { customerId: user.email };
  res.send({ data: await paymentsCollection.find(filter).sort({ createdAt: -1 }).limit(500).toArray() });
});

// TODO (Stripe): ekhane apnar payment logic bosaben.
// checkout: booking ta nijer ki na, status "completed" ki na, ar paid na ki na check kore
//           totalPrice DB theke niye Stripe session banan, { data: { url } } pathan
// verify:   Stripe theke session verify kore tarpor-i paymentStatus "paid" korben
// refund:   admin only
const pending = (_req: unknown, res: { status: (c: number) => { send: (b: object) => void } }) =>
  res.status(501).send({ message: "Online payment is not connected yet" });

paymentsRouter.post("/checkout", requireAuth("customer"), pending);
paymentsRouter.post("/verify", requireAuth("customer"), pending);
paymentsRouter.post("/:id/refund", requireAuth("admin"), pending);