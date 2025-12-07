import { z } from 'zod';

export const loginSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
});

export const employeeSchema = z.object({
  username: z.string().min(1).optional(), // Optional - auto-generated if not provided (legacy format: 110001, etc.)
  name: z.string().min(2, 'Name must be at least 2 characters'),
  password: z.string().min(1, 'Password is required'), // Legacy system allowed short passwords
  position: z.enum(['Admin', 'Cashier']),
});

export const employeeUpdateSchema = z.object({
  name: z.string().min(2).optional(),
  password: z.string().min(4).optional(),
  position: z.enum(['Admin', 'Cashier']).optional(),
});

// Note: Item creation schema removed - legacy system did not allow item management
// Items are read-only from the database (migrated from itemDatabase.txt and rentalDatabase.txt)

export const cartItemSchema = z.object({
  itemId: z.number().int().positive(),
  quantity: z.number().int().positive('Quantity must be at least 1'),
});

export const saleSchema = z.object({
  items: z.array(cartItemSchema).min(1, 'Cart cannot be empty'),
  paymentType: z.enum(['CASH', 'CARD']),
  couponCode: z.string().optional(),
  cashAmount: z.number().optional(), // For cash payments
  cardNumber: z.string().length(16).optional(), // For card payments
});

export const rentalSchema = z.object({
  customerPhone: z.string().length(10, 'Phone must be 10 digits'),
  items: z.array(cartItemSchema).min(1, 'Cart cannot be empty'),
  paymentType: z.enum(['CASH', 'CARD']),
});

export const returnSchema = z.object({
  rentalId: z.number().int().positive().optional(),
  items: z.array(z.object({
    itemId: z.number().int().positive(),
    quantity: z.number().int().positive(),
  })).optional(),
  reason: z.enum(['UNSATISFACTORY', 'RENTAL_RETURN']),
});

export const customerSchema = z.object({
  phone: z.string().length(10, 'Phone must be 10 digits'),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type EmployeeInput = z.infer<typeof employeeSchema>;
export type EmployeeUpdateInput = z.infer<typeof employeeUpdateSchema>;
// ItemInput type removed - items are read-only
export type SaleInput = z.infer<typeof saleSchema>;
export type RentalInput = z.infer<typeof rentalSchema>;
export type ReturnInput = z.infer<typeof returnSchema>;
