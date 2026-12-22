import type { Request, Response } from "express";
import testimonialService from "./testimonials.service.ts";

const getAllTestimonials = async (
  req: Request,
  res: Response
) => {
  const testimonials =
    await testimonialService.loadAllTestimonials();

  res.status(200).send({
    data: testimonials,
  });
};

export default {
  getAllTestimonials,
};