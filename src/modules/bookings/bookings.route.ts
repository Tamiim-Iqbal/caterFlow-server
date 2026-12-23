import { Router } from "express";
import { db } from "../config/db.ts";
import packageService from "../packages/packages.service.ts";

export const bookingsRouter = Router();

// POST /api/v1/bookings
bookingsRouter.post("/", async (req, res) => {
  const { packageId, customerName, customerEmail, eventDate, note } = req.body ?? {};
  const phone = String(req.body?.phone ?? "").trim();
  const venue = String(req.body?.venue ?? "").trim();
  const guests = Number(req.body?.guests);

  const pkg = await packageService.loadPackageById(String(packageId));
  if (!pkg) return void res.status(404).send({ message: "Package not found" });

  if (!/^(\+?88)?01[3-9]\d{8}$/.test(phone))
    return void res.status(400).send({ message: "Enter a valid phone number" });
  if (!venue)
    return void res.status(400).send({ message: "Venue address is required" });

  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
  if (!customerEmail || !(String(eventDate) > today))
    return void res.status(400).send({ message: "Choose a future event date" });
  if (!Number.isInteger(guests) || guests < pkg.minGuests)
    return void res.status(400).send({ message: `Minimum ${pkg.minGuests} guests` });

  const result = await db.collection("bookings").insertOne({
    packageId: String(pkg._id),
    packageName: pkg.name,
    managerEmail: pkg.managerEmail,
    customerName,
    customerEmail,
    phone,
    eventDate,
    venue,
    note,
    guests,
    totalPrice: guests * pkg.pricePerPerson,
    status: "pending",
    createdAt: new Date().toISOString(),
  });
  res.status(201).send({ data: { id: result.insertedId } });
});