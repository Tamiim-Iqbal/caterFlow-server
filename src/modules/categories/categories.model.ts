import { ObjectId } from "mongodb";
import { db } from "../config/db.ts";

export interface Category {
  _id: ObjectId;
  name: string;
  slug: string;
  description: string;
  image: string;
  packageCount: number;
}

export const categoriesCollection =
  db.collection<Category>("categories");