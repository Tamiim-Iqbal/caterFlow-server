import {
  categoriesCollection,
  type Category,
} from "./categories.model.ts";


// GET /categories/popular (Frontend: Home Page)
const loadPopularCategories = async (): Promise<Category[]> => {
  const results = await categoriesCollection
    .find()
    .sort({ packageCount: -1 })
    .limit(5)
    .toArray();

  return results;
};

export default {
  loadPopularCategories,
};