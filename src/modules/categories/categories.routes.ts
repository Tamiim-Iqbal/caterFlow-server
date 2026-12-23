import { Router } from "express";
import categoryController from "./categories.controller.ts";

export const categoriesRouter = Router();

categoriesRouter.get("/", categoryController.getAllCategories);
categoriesRouter.get("/popular", categoryController.getPopularCategories);