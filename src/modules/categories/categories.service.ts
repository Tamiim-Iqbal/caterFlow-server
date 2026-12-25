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
  // packageCount save kora number theke na, asol package gune ber kora hoy
  return categoriesCollection
    .aggregate<Category>([
      {
        $lookup: {
          from: "packages",
          localField: "name",
          foreignField: "category",
          pipeline: [{ $match: { approvalStatus: "approved" } }],
          as: "packages",
        },
      },
      { $set: { packageCount: { $size: "$packages" } } },
      { $unset: "packages" },
      { $sort: { packageCount: -1, name: 1 } },
      { $limit: 5 },
    ])
    .toArray();
};

export default {
  loadAllCategories,
  loadPopularCategories,
};