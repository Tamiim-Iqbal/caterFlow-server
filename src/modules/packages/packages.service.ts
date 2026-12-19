import { packagesCollection, type Package } from "./packages.model.ts";

const loadAllPackages = async(): Promise<Package[]> => {
  const cursor = packagesCollection.find();
  const results = await cursor.toArray();
  return results;

}

export default {
    loadAllPackages
}

