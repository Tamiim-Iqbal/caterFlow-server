import { ObjectId } from "mongodb";
import { db } from "../config/db.ts";

export interface Testimonial {
  _id: ObjectId;
  name: string;
  email: string;
  event: string;
  rating: number;
  text: string;
  image?: string;
}

export const testimonialsCollection =
  db.collection<Testimonial>("testimonials");