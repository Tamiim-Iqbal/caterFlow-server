import { packagesCollection, type Package } from "./packages.model.ts";

const loadAllPackages = async(): Promise<Package[]> => {
  const cursor = packagesCollection.find();
  return cursor.toArray();

}

export default {
    loadAllPackages
}

