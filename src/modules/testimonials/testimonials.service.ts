import {
  testimonialsCollection,
  type Testimonial,
} from "./testimonials.model.ts";

const loadAllTestimonials = async (): Promise<Testimonial[]> => {
  const results = await testimonialsCollection
    .find()
    .toArray();

  return results;
};

export default {
  loadAllTestimonials,
};