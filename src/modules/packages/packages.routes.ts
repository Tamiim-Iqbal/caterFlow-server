import { Router } from "express";
import packageController from "./packages.controller.ts";

export const packagesRouter = Router();

// GET /api/v1/packages (Frontend : Catering Packages Page)
packagesRouter.get('/', packageController.getAllPackages);

// GET /api/v1/packages/featured (Frontend : Home Page)
packagesRouter.get("/featured", packageController.getFeaturedPackages);

// keep below /featured
packagesRouter.get("/:id", packageController.getPackageById);