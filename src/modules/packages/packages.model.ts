import { ObjectId } from "mongodb";
import { db } from "../config/db.ts";

export type FoodCategory =
  | "appetizer"
  | "main_course"
  | "side_dish"
  | "dessert"
  | "beverage";

export interface MenuItem {
  name: string;
  description: string;
  foodCategory: FoodCategory;
  image?: string;
}

export interface Package {
  _id: ObjectId;
  name: string;
  shortDescription: string;
  description: string;
  image: string;
  category: string;
  pricePerPerson: number;
  minGuests: number;
  additionalInfo?: string;
  menuItems: MenuItem[];
  businessName: string;
  managerName: string;
  managerEmail: string;
  orderCount: number;
  approvalStatus: string;
  createdAt: string;
  updatedAt: string;
}

export const packagesCollection = db.collection<Package>("packages");