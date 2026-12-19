import { Router } from "express";
import packageController from "./packages.controller.ts";
export const packagesRouter = Router();

packagesRouter.get('/', packageController.getAllPackages);