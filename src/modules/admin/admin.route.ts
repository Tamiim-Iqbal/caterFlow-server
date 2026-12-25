import { Router } from "express";
import type { Filter, Document } from "mongodb";
import { db } from "../config/db.ts";
import { requireAuth } from "../auth/auth.middleware.ts";
import { HttpError, escapeRegex, oid, text } from "../config/utils.ts";

export const adminRouter = Router();
adminRouter.use(requireAuth("admin"));
const users = db.collection("user");
const categories = db.collection("categories");
const safe = { name: 1, email: 1, image: 1, phone: 1, address: 1, userRole: 1, active: 1, createdAt: 1 };

adminRouter.get("/users", async (req, res) => {
  const filter: Filter<Document> =
    req.query.role === "manager" ? { userRole: "manager" } : { userRole: { $nin: ["manager", "admin"] } };
  if (req.query.search) {
    const regex = { $regex: escapeRegex(req.query.search), $options: "i" };
    filter.$or = [{ name: regex }, { email: regex }];
  }
  res.send({ data: await users.find(filter, { projection: safe }).sort({ createdAt: -1 }).limit(500).toArray() });
});

adminRouter.patch("/users/:id", async (req, res) => {
  const { role, active } = req.body ?? {};
  if (String(req.params.id) === res.locals.user.id) throw new HttpError(409, "You cannot change your own account");
  const set: Document = {};
  if (["customer", "manager", "admin"].includes(role)) set.userRole = role;
  if (typeof active === "boolean") set.active = active;
  if (!Object.keys(set).length) throw new HttpError(400, "Nothing to update");
  await users.updateOne({ _id: oid(req.params.id) }, { $set: set });
  res.send({ data: true });
});

adminRouter.post("/managers", async (req, res) => {
  const email = text(req.body?.email, "Email", 200).toLowerCase();
  const result = await users.updateOne(
    { email, userRole: { $ne: "admin" } },
    { $set: { userRole: "manager", active: true } },
  );
  if (!result.matchedCount) throw new HttpError(404, "No registered user with this email");
  res.send({ data: true });
});

const parse = (body: any) => {
  const name = text(body?.name, "Name", 80);
  return {
    name,
    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    description: text(body?.description, "Description", 300),
    image: text(body?.image, "Image", 500),
  };
};
const ensureUnique = async (slug: string, id?: string) => {
  const found = await categories.findOne({ slug });
  if (found && String(found._id) !== id) throw new HttpError(409, "This category already exists");
};

adminRouter.post("/categories", async (req, res) => {
  const data = parse(req.body);
  await ensureUnique(data.slug);
  await categories.insertOne({ ...data, packageCount: 0 });
  res.status(201).send({ data: true });
});

adminRouter.put("/categories/:id", async (req, res) => {
  const data = parse(req.body);
  await ensureUnique(data.slug, String(req.params.id));
  const old = await categories.findOne({ _id: oid(req.params.id) });
  if (!old) throw new HttpError(404, "Category not found");
  await categories.updateOne({ _id: old._id }, { $set: data });
  await db.collection("packages").updateMany({ category: old.name }, { $set: { category: data.name } });
  res.send({ data: true });
});

adminRouter.delete("/categories/:id", async (req, res) => {
  const category = await categories.findOne({ _id: oid(req.params.id) });
  if (!category) throw new HttpError(404, "Category not found");
  if (await db.collection("packages").countDocuments({ category: category.name }))
    throw new HttpError(409, "Packages still use this category");
  await categories.deleteOne({ _id: category._id });
  res.send({ data: true });
});