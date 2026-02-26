import { z } from "zod";

export const addressSchema = z.object({
  full_name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().optional().nullable(),
  line1: z.string().min(5, "Address is required"),
  line2: z.string().optional().nullable(),
  city: z.string().min(2, "City is required"),
  state: z.string().optional().nullable(),
  postal_code: z.string().optional().nullable(),
  country: z.string().min(2, "Country is required").default("SA"),
  is_default: z.boolean().default(false),
});

export const checkoutShippingSchema = z.object({
  full_name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().min(9, "Phone number is required"),
  line1: z.string().min(5, "Address is required"),
  line2: z.string().optional().nullable(),
  city: z.string().min(2, "City is required"),
  state: z.string().optional().nullable(),
  postal_code: z.string().optional().nullable(),
  country: z.string().min(2, "Country is required").default("SA"),
  save_address: z.boolean().default(false),
  address_id: z.string().uuid().optional().nullable(),
});

export type AddressInput = z.infer<typeof addressSchema>;
export type CheckoutShippingInput = z.infer<typeof checkoutShippingSchema>;
