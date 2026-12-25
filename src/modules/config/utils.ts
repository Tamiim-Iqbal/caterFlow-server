import { ObjectId } from "mongodb";

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export const oid = (id: unknown) => {
  if (!ObjectId.isValid(String(id))) throw new HttpError(404, "Not found");
  return new ObjectId(String(id));
};

export const text = (value: unknown, label: string, max = 2000) => {
  const result = String(value ?? "").trim();
  if (!result || result.length > max) throw new HttpError(400, `${label} is required`);
  return result;
};

export const escapeRegex = (value: unknown) =>
  String(value ?? "").trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });