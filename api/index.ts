import type { VercelRequest, VercelResponse } from "@vercel/node";
import app from "../src/app.ts";
import { connectToMongoDB } from "../src/modules/config/db.ts";

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  try {
    await connectToMongoDB();
    console.log("Incoming URL:", req.url);
    return app(req, res);
  } catch (error) {
    console.error("Database connection error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
}