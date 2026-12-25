import { Router } from "express";
import type { Filter } from "mongodb";
import { db } from "../config/db.ts";
import { requireAuth, type AuthUser } from "../auth/auth.middleware.ts";
import { packagesCollection, type Package } from "../packages/packages.model.ts";
import { HttpError, escapeRegex, oid, text } from "../config/utils.ts";

export const manageRouter = Router();
const businesses = db.collection("businesses");
const foods = ["appetizer", "main_course", "side_dish", "dessert", "beverage"];

const own = (user: AuthUser): Filter<Package> =>
  user.role === "admin" ? {} : { managerEmail: user.email };

const parse = (body: any) => {
  const pricePerPerson = Number(body.pricePerPerson);
  const minGuests = Number(body.minGuests);
  if (!(pricePerPerson > 0) || !Number.isInteger(pricePerPerson)) throw new HttpError(400, "Enter a whole price above 0");
  if (!Number.isInteger(minGuests) || minGuests < 1) throw new HttpError(400, "Enter a valid minimum guest count");
  if (!Array.isArray(body.menuItems) || !body.menuItems.length) throw new HttpError(400, "Add at least one menu item");
  return {
    name: text(body.name, "Name", 120),
    shortDescription: text(body.shortDescription, "Short description", 200),
    description: text(body.description, "Description"),
    category: text(body.category, "Category", 80),
    image: text(body.image, "Image", 500),
    additionalInfo: String(body.additionalInfo ?? "").slice(0, 1000),
    pricePerPerson,
    minGuests,
    menuItems: body.menuItems.map((item: any) => {
      if (!foods.includes(item.foodCategory)) throw new HttpError(400, "Choose a food category");
      return {
        name: text(item.name, "Item name", 100),
        description: text(item.description, "Item description", 300),
        foodCategory: item.foodCategory,
        image: String(item.image ?? ""),
      };
    }),
  };
};

const guard = requireAuth("manager", "admin");

manageRouter.get("/packages", guard, async (req, res) => {
  const filter: Filter<Package> = { ...own(res.locals.user), approvalStatus: { $ne: "archived" } };
  if (req.query.search) filter.name = { $regex: escapeRegex(req.query.search), $options: "i" };
  if (req.query.category) filter.category = String(req.query.category);
  if (req.query.manager && res.locals.user.role === "admin") filter.managerEmail = String(req.query.manager);
  res.send({ data: await packagesCollection.find(filter).sort({ createdAt: -1 }).toArray() });
});

manageRouter.post("/packages", requireAuth("manager"), async (req, res) => {
  const user: AuthUser = res.locals.user;
  const business = await businesses.findOne({ email: user.email });
  if (!business) throw new HttpError(409, "Save your business profile first");
  const now = new Date().toISOString();
  await packagesCollection.insertOne({
    ...parse(req.body ?? {}),
    businessName: business.businessName,
    managerName: user.name,
    managerEmail: user.email,
    orderCount: 0,
    approvalStatus: "approved",
    createdAt: now,
    updatedAt: now,
  } as Package);
  res.status(201).send({ data: true });
});

manageRouter.put("/packages/:id", guard, async (req, res) => {
  const result = await packagesCollection.updateOne(
    { _id: oid(req.params.id), ...own(res.locals.user) },
    { $set: { ...parse(req.body ?? {}), updatedAt: new Date().toISOString() } },
  );
  if (!result.matchedCount) throw new HttpError(404, "Package not found");
  res.send({ data: true });
});

// admin er hidden package manager nije publish korte parbe na
manageRouter.patch("/packages/:id/visibility", requireAuth("admin"), async (req, res) => {
  const approvalStatus = req.body?.visible ? "approved" : "hidden";
  await packagesCollection.updateOne({ _id: oid(req.params.id) }, { $set: { approvalStatus } });
  res.send({ data: true });
});

manageRouter.delete("/packages/:id", guard, async (req, res) => {
  const filter = { _id: oid(req.params.id), ...own(res.locals.user) };
  if (!(await packagesCollection.findOne(filter))) throw new HttpError(404, "Package not found");
  const booked = await db.collection("bookings").countDocuments({ packageId: String(req.params.id) });
  if (booked) await packagesCollection.updateOne(filter, { $set: { approvalStatus: "archived" } });
  else await packagesCollection.deleteOne(filter);
  res.send({ data: true });
});

manageRouter.get("/business", requireAuth("manager"), async (_req, res) => {
  res.send({ data: await businesses.findOne({ email: res.locals.user.email }) });
});

manageRouter.put("/business", requireAuth("manager"), async (req, res) => {
  const { email } = res.locals.user as AuthUser;
  const body = req.body ?? {};
  const business = {
    businessName: text(body.businessName, "Business name", 120),
    description: text(body.description, "Description"),
    phone: text(body.phone, "Contact number", 20),
    address: text(body.address, "Address", 300),
    image: String(body.image ?? ""),
  };
  await businesses.updateOne({ email }, { $set: business }, { upsert: true });
  await packagesCollection.updateMany({ managerEmail: email }, { $set: { businessName: business.businessName } });
  res.send({ data: true });
});