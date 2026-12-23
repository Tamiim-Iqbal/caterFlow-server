import {
  categoriesCollection,
  type Category,
} from "./categories.model.ts";

// GET /categories
const loadAllCategories = async (): Promise<Category[]> => {
  return categoriesCollection.find().sort({ name: 1 }).toArray();
};

// GET /categories/popular (Frontend: Home Page)
const loadPopularCategories = async (): Promise<Category[]> => {
  return categoriesCollection
    .find()
    .sort({ packageCount: -1 })
    .limit(5)
    .toArray();
};

export default {
  loadAllCategories,
  loadPopularCategories,
};