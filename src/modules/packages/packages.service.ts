import { ObjectId, type Filter, type Sort } from "mongodb";
import { escapeRegex } from "../config/utils.ts";
import { packagesCollection, type Package } from "./packages.model.ts";

// GET /api/v1/packages: search, filter, sort, pagination shob DB query te
const loadAllPackages = async (query: Record<string, unknown>) => {
  const filter: Filter<Package> = { approvalStatus: "approved" };
  if (query.search) {
    const regex = { $regex: escapeRegex(query.search), $options: "i" };
    filter.$or = [{ name: regex }, { businessName: regex }, { shortDescription: regex }];
  }
  if (query.category) filter.category = String(query.category);
  if (query.business) filter.businessName = String(query.business);
  const [min, max] = String(query.price ?? "").split("-").map(Number);
  if (min >= 0 && max > 0) filter.pricePerPerson = { $gte: min, $lte: max };

  const sort: Sort = query.sort === "price_asc" ? { pricePerPerson: 1, _id: 1 }
    : query.sort === "price_desc" ? { pricePerPerson: -1, _id: 1 } : { createdAt: -1, _id: 1 };
  const limit = 9;
  const page = Math.max(1, Math.floor(Number(query.page)) || 1);

  const [items, total, names] = await Promise.all([
    packagesCollection.find(filter).sort(sort).skip((page - 1) * limit).limit(limit).toArray(),
    packagesCollection.countDocuments(filter),
    // business filter dropdown er jonno
    packagesCollection
      .aggregate<{ _id: string }>([
        { $match: { approvalStatus: "approved" } },
        { $group: { _id: "$businessName" } },
        { $sort: { _id: 1 } },
      ])
      .toArray(),
  ]);
  return { items, total, businesses: names.map((n) => n._id), page, pages: Math.max(1, Math.ceil(total / limit)) };
};

// GET /api/v1/packages/featured (Frontend : Home Page)
const loadFeaturedPackages = async (): Promise<Package[]> => {
  const results = await packagesCollection
    .find({
      approvalStatus: "approved",
    })
    .sort({ orderCount: -1 })
    .limit(6)
    .toArray();

  return results;
};

const loadPackageById = async (id: string) =>
  ObjectId.isValid(id)
    ? packagesCollection.findOne({ _id: new ObjectId(id), approvalStatus: "approved" })
    : null;

export default {
    loadPackageById,
    loadAllPackages,
    loadFeaturedPackages
}