import { ObjectId } from "mongodb";
import { packagesCollection, type Package } from "./packages.model.ts";

// GET /api/v1/packages (Frontend : Catering Packages Page)
const loadAllPackages = async (search = ""): Promise<Package[]> => {
  const text = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = { $regex: text, $options: "i" };

  return packagesCollection
    .find({
      approvalStatus: "approved",
      $or: [{ name: regex }, { businessName: regex }, { shortDescription: regex }],
    })
    .sort({ createdAt: -1 })
    .toArray();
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