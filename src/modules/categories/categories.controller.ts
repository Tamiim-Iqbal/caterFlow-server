import type { Request, Response } from "express";
import categoryService from "./categories.service.ts";

// GET /categories
const getAllCategories = async (req: Request, res: Response) => {
  const categories = await categoryService.loadAllCategories();
  res.status(200).send({ data: categories });
};

// GET /categories/popular (Frontend: Home Page)
const getPopularCategories = async (req: Request, res: Response) => {
  const categories = await categoryService.loadPopularCategories();
  res.status(200).send({ data: categories });
};

export default {
  getAllCategories,
  getPopularCategories,
};