import type { Request, Response } from "express";
import categoryService from "./categories.service.ts";


// GET /categories/popular (Frontend: Home Page)
const getPopularCategories = async (
  req: Request,
  res: Response
) => {
  const categories = await categoryService.loadPopularCategories();

  res.status(200).send({
    data: categories,
  });
};

export default {
  getPopularCategories,
};