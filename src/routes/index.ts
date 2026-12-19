import { Router } from "express";
import { availabilityRouter } from "../modules/availability/availability.route.ts";
import { packagesRouter } from "../modules/packages/packages.routes.ts";
import { paymentsRouter } from "../modules/payments/payments.route.ts";


const router = Router();
router.use('/availability', availabilityRouter);
router.use('/packages', packagesRouter);
router.use('/payments', paymentsRouter);

export default router;