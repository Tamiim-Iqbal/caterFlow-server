import type { NextFunction, Request, Response } from "express";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { ObjectId } from "mongodb";
import { db } from "../config/db.ts";

export type Role = "customer" | "manager" | "admin";
export interface AuthUser { id: string; name: string; email: string; role: Role }

const clientUrl = process.env.CLIENT_URL ?? "http://localhost:3000";
const jwks = createRemoteJWKSet(new URL(`${clientUrl}/api/auth/jwks`));

export const requireAuth = (...roles: Role[]) =>
  async (req: Request, res: Response, next: NextFunction) => {
    const token = req.headers.authorization?.replace(/^Bearer /, "");
    if (!token) return void res.status(401).send({ message: "Please sign in" });

    let id: string;
    try {
      const { payload } = await jwtVerify(token, jwks, { issuer: clientUrl, audience: clientUrl });
      id = String(payload.sub);
    } catch {
      return void res.status(401).send({ message: "Session expired. Sign in again" });
    }

    // role DB theke nei, tai role change / deactivate sathe sathe kaj kore
    const doc = ObjectId.isValid(id)
      ? await db.collection("user").findOne({ _id: new ObjectId(id) })
      : null;
    if (!doc || doc.active === false)
      return void res.status(403).send({ message: "This account is deactivated" });

    const role: Role = doc.userRole === "admin" || doc.userRole === "manager" ? doc.userRole : "customer";
    if (roles.length && !roles.includes(role))
      return void res.status(403).send({ message: "You do not have access" });

    res.locals.user = { id, name: doc.name, email: doc.email, role } satisfies AuthUser;
    next();
  };