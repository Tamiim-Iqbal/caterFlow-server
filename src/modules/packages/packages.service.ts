import { packagesCollection, type Package } from "./packages.model.ts";

// GET /api/v1/packages (Frontend : Catering Packages Page)
const loadAllPackages = async(): Promise<Package[]> => {
  const cursor = packagesCollection.find();
  const results = await cursor.toArray();
  return results;

}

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

export default {
    loadAllPackages,
    loadFeaturedPackages
}

