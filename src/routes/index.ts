import { Router } from "express";
import { availabilityRouter } from "../modules/availability/availability.route.ts";
import { packagesRouter } from "../modules/packages/packages.routes.ts";


const router = Router();
router.use('/availability', availabilityRouter);
router.use('/packages', packagesRouter);

export default router;