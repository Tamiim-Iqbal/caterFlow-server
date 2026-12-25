import { bookingsRouter } from "../modules/bookings/bookings.route.ts";
import { Router } from "express";
import { availabilityRouter } from "../modules/availability/availability.route.ts";
import { packagesRouter } from "../modules/packages/packages.routes.ts";
import { paymentsRouter } from "../modules/payments/payments.route.ts";
import { testimonialsRouter } from "../modules/testimonials/testimonials.routes.ts";
import { categoriesRouter } from "../modules/categories/categories.routes.ts";


const router = Router();
router.use('/availability', availabilityRouter);
router.use('/packages', packagesRouter);
router.use('/payments', paymentsRouter);
router.use("/categories", categoriesRouter);
router.use("/testimonials", testimonialsRouter);

router.use("/bookings", bookingsRouter);

export default router;
