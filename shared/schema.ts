import { z } from "zod";
import { ObjectId } from "mongodb";

// MongoDB User Document Interface
export interface User {
  _id: ObjectId;
  username: string;
  email: string;
  password: string;
  fullName: string;
  createdAt: Date;
}

// MongoDB Record Document Interface
export interface Record {
  _id: ObjectId;
  title: string;
  content: string;
  category?: string;
  userId: ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

// Zod Schemas for validation
export const insertUserSchema = z.object({
  username: z.string().min(1, "Username is required"),
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  fullName: z.string().min(1, "Full name is required"),
  confirmPassword: z.string().min(1, "Please confirm your password"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

export const insertRecordSchema = z.object({
  title: z.string().min(1, "Title is required"),
  content: z.string().min(1, "Content is required"),
  category: z.string().optional(),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type LoginUser = z.infer<typeof loginSchema>;
export type InsertRecord = z.infer<typeof insertRecordSchema>;
