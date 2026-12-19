import { ObjectId } from "mongodb";
import { db } from "../config/db.ts";

export type FoodCategory =
  | "appetizer"
  | "main_course"
  | "dessert"
  | "beverage"
  | "other";

export type PackageVisibility = "published" | "hidden";

// Menu items are embedded inside the package
export interface MenuItem {
  name: string;
  description: string;
  image?: string;
  foodCategory: FoodCategory;
}

export interface Package {
  _id: ObjectId;
  managerId: string;
  name: string;
  description: string;
  categoryId: string;
  images: string[];
  pricePerPerson: number;
  minGuests: number;
  additionalInfo?: string;
  menuItems: MenuItem[];
  visibility: PackageVisibility;
  isDeleted: boolean;
  bookingCount: number;
  createdAt: string;
  updatedAt: string;
}

export type CreatePackage = Omit<
  Package,
  "_id" | "createdAt" | "updatedAt" | "bookingCount"
>;

export const packagesCollection = db.collection<Package>("packages");