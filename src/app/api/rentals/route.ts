import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { verifyToken, getTokenFromHeader } from '@/lib/auth';
import { rentalSchema } from '@/lib/validation';
import { apiError, apiSuccess, calculateTax, calculateTotal, getRentalDueDate, validatePhone } from '@/lib/utils';

// GET all rentals
export async function GET(request: NextRequest) {
  try {
    const token = getTokenFromHeader(request.headers.get('authorization'));
    if (!token) return apiError('Unauthorized', 401);

    const payload = verifyToken(token);
    if (!payload) return apiError('Invalid token', 401);

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const phone = searchParams.get('phone');

    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    if (phone) where.customer = { phone };

    const rentals = await prisma.rental.findMany({
      where,
      include: {
        customer: true,
        employee: { select: { name: true } },
        items: { include: { item: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return apiSuccess(rentals);
  } catch (error) {
    console.error('Get rentals error:', error);
    return apiError('Internal server error', 500);
  }
}

// POST create new rental
export async function POST(request: NextRequest) {
  try {
    const token = getTokenFromHeader(request.headers.get('authorization'));
    if (!token) return apiError('Unauthorized', 401);

    const payload = verifyToken(token);
    if (!payload) return apiError('Invalid token', 401);

    const body = await request.json();
    const parsed = rentalSchema.safeParse(body);
    
    if (!parsed.success) {
      return apiError(parsed.error.errors[0].message);
    }

    const { customerPhone, items, paymentType } = parsed.data;

    if (!validatePhone(customerPhone)) {
      return apiError('Invalid phone number');
    }

    // Find or create customer
    let customer = await prisma.customer.findUnique({
      where: { phone: customerPhone },
    });

    if (!customer) {
      customer = await prisma.customer.create({
        data: { phone: customerPhone },
      });
    }

    // Fetch rental items and validate stock
    const itemIds = items.map(i => i.itemId);
    const dbItems = await prisma.item.findMany({
      where: { id: { in: itemIds }, isRental: true },
    });

    if (dbItems.length !== itemIds.length) {
      return apiError('One or more rental items not found');
    }

    // Check stock availability
    for (const cartItem of items) {
      const dbItem = dbItems.find(i => i.id === cartItem.itemId);
      if (!dbItem || dbItem.quantity < cartItem.quantity) {
        return apiError(`Insufficient stock for item: ${dbItem?.name || cartItem.itemId}`);
      }
    }

    // Calculate subtotal
    let subtotal = 0;
    const rentalItems = items.map(cartItem => {
      const dbItem = dbItems.find(i => i.id === cartItem.itemId)!;
      const itemTotal = dbItem.price * cartItem.quantity;
      subtotal += itemTotal;
      return {
        itemId: cartItem.itemId,
        quantity: cartItem.quantity,
        price: dbItem.price,
      };
    });

    const tax = calculateTax(subtotal);
    const total = calculateTotal(subtotal, tax);
    const dueDate = getRentalDueDate();

    // Create rental transaction
    const rental = await prisma.$transaction(async (tx) => {
      const newRental = await tx.rental.create({
        data: {
          customerId: customer!.id,
          employeeId: payload.id,
          subtotal,
          tax,
          total,
          paymentType,
          dueDate,
          items: {
            create: rentalItems,
          },
        },
        include: {
          customer: true,
          items: { include: { item: true } },
        },
      });

      // Update inventory
      for (const cartItem of items) {
        await tx.item.update({
          where: { id: cartItem.itemId },
          data: { quantity: { decrement: cartItem.quantity } },
        });
      }

      return newRental;
    });

    return apiSuccess(rental, 201);
  } catch (error) {
    console.error('Create rental error:', error);
    return apiError('Internal server error', 500);
  }
}
