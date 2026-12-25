import { bookingsRouter } from "../modules/bookings/bookings.route.ts";
import { Router } from "express";
import { availabilityRouter } from "../modules/availability/availability.route.ts";
import { packagesRouter } from "../modules/packages/packages.routes.ts";
import { paymentsRouter } from "../modules/payments/payments.route.ts";
import { testimonialsRouter } from "../modules/testimonials/testimonials.routes.ts";
import { categoriesRouter } from "../modules/categories/categories.routes.ts";


import { manageRouter } from "../modules/manage/manage.route.ts";
import { adminRouter } from "../modules/admin/admin.route.ts";
import { statsRouter } from "../modules/stats/stats.route.ts";

import { notificationsRouter } from "../modules/notifications/notifications.route.ts";
import { assistantRouter } from "../modules/assistant/assistant.route.ts";
import { contactRouter } from "../modules/contact/contact.route.ts";

const router = Router();
router.use('/availability', availabilityRouter);
router.use('/packages', packagesRouter);
router.use('/payments', paymentsRouter);
router.use("/categories", categoriesRouter);
router.use("/testimonials", testimonialsRouter);

router.use("/bookings", bookingsRouter);

router.use("/manage", manageRouter);
router.use("/admin", adminRouter);
router.use("/stats", statsRouter);

router.use("/notifications", notificationsRouter);
router.use("/assistant", assistantRouter);
router.use("/contact", contactRouter);

export default router;