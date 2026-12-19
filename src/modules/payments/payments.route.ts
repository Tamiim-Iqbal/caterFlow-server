import { Router } from "express";
import paymentsController from "./payments.controller.ts";

export const paymentsRouter = Router();

paymentsRouter.get("/", paymentsController.getAllPayments);