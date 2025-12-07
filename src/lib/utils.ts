import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const TAX_RATE = parseFloat(process.env.TAX_RATE || "0.06");
export const RENTAL_DAYS = 14;
export const LATE_FEE_RATE = 0.1;

export function calculateTax(subtotal: number): number {
  return Math.round(subtotal * TAX_RATE * 100) / 100;
}

export function calculateTotal(subtotal: number, tax: number, discount: number = 0): number {
  return Math.round((subtotal + tax - discount) * 100) / 100;
}

export function calculateLateFee(daysLate: number, originalPrice: number): number {
  if (daysLate <= 0) return 0;
  return Math.round(originalPrice * LATE_FEE_RATE * daysLate * 100) / 100;
}

export function getDaysLate(dueDate: Date): number {
  const now = new Date();
  const diff = now.getTime() - dueDate.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  return Math.max(0, days);
}

export function getRentalDueDate(): Date {
  const date = new Date();
  date.setDate(date.getDate() + RENTAL_DAYS);
  return date;
}

export function apiError(message: string, status: number = 400) {
  return Response.json({ error: message }, { status });
}

export function apiSuccess<T>(data: T, status: number = 200) {
  return Response.json(data, { status });
}

export function validateCardNumber(cardNumber: string): boolean {
  return /^\d{16}$/.test(cardNumber);
}

export function validatePhone(phone: string): boolean {
  return /^\d{10}$/.test(phone);
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatPhone(phone: string): string {
  if (phone.length !== 10) return phone;
  return `(${phone.slice(0, 3)}) ${phone.slice(3, 6)}-${phone.slice(6)}`;
}
