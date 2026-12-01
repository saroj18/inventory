import { z } from "zod";

export const productFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(120, "Name must be 120 characters or fewer"),
  sku: z
    .string()
    .trim()
    .min(2, "SKU must be at least 2 characters")
    .max(60, "SKU must be 60 characters or fewer"),
  category: z
    .string()
    .trim()
    .min(2, "Category is required")
    .max(80, "Category must be 80 characters or fewer"),
  description: z.string().trim().max(2000, "Description is too long").optional(),
  price: z.number().min(0.01, "Price must be greater than zero"),
  stock: z.number().int().min(0, "Stock cannot be negative"),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;
