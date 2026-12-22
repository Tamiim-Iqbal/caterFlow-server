import { Router } from "express";
import categoryController from "./categories.controller.ts";

export const categoriesRouter = Router();

// GET /categories/popular (Frontend: Home Page)
categoriesRouter.get("/popular", categoryController.getPopularCategories);