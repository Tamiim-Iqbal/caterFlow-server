import { Router } from "express";
import testimonialController from "./testimonials.controller.ts";

export const testimonialsRouter = Router();

testimonialsRouter.get("/", testimonialController.getAllTestimonials);