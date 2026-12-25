import { ObjectId } from "mongodb";
import { db } from "../config/db.ts";

export type PaymentMethod = "stripe" | "sslcommerz";

export type PaymentStatus =
  | "pending"
  | "paid"
  | "failed"
  | "refunded"
  | "cancelled";

export interface Payment {
  _id: ObjectId;
  bookingId: string;
  customerId: string;
  managerId: string;
  customerName?: string;
  packageName?: string;
  attempt?: number;
  paymentIntent?: string;
  amount: number;
  currency: "BDT" | "USD";
  paymentMethod: PaymentMethod;
  transactionId?: string;
  gatewaySessionId?: string;
  status: PaymentStatus;
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type CreatePayment = Omit<
  Payment,
  "_id" | "createdAt" | "updatedAt"
>;

export const paymentsCollection =
  db.collection<Payment>("payments");