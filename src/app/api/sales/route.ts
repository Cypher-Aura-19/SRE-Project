import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { verifyToken, getTokenFromHeader } from '@/lib/auth';
import { saleSchema } from '@/lib/validation';
import { apiError, apiSuccess, calculateTax, calculateTotal, validateCardNumber } from '@/lib/utils';

// GET all sales
export async function GET(request: NextRequest) {
  try {
    const token = getTokenFromHeader(request.headers.get('authorization'));
    if (!token) return apiError('Unauthorized', 401);

    const payload = verifyToken(token);
    if (!payload) return apiError('Invalid token', 401);

    const sales = await prisma.sale.findMany({
      include: {
        employee: { select: { name: true } },
        items: { include: { item: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return apiSuccess(sales);
  } catch (error) {
    console.error('Get sales error:', error);
    return apiError('Internal server error', 500);
  }
}

// POST create new sale
export async function POST(request: NextRequest) {
  try {
    const token = getTokenFromHeader(request.headers.get('authorization'));
    if (!token) return apiError('Unauthorized', 401);

    const payload = verifyToken(token);
    if (!payload) return apiError('Invalid token', 401);

    const body = await request.json();
    const parsed = saleSchema.safeParse(body);
    
    if (!parsed.success) {
      return apiError(parsed.error.errors[0].message);
    }

    const { items, paymentType, couponCode, cashAmount, cardNumber } = parsed.data;

    // Validate card number for card payments
    if (paymentType === 'CARD' && cardNumber && !validateCardNumber(cardNumber)) {
      return apiError('Invalid card number');
    }

    // Fetch items and validate stock
    const itemIds = items.map(i => i.itemId);
    const dbItems = await prisma.item.findMany({
      where: { id: { in: itemIds }, isRental: false },
    });

    if (dbItems.length !== itemIds.length) {
      return apiError('One or more items not found');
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
    const saleItems = items.map(cartItem => {
      const dbItem = dbItems.find(i => i.id === cartItem.itemId)!;
      const itemTotal = dbItem.price * cartItem.quantity;
      subtotal += itemTotal;
      return {
        itemId: cartItem.itemId,
        quantity: cartItem.quantity,
        price: dbItem.price,
      };
    });

    // Apply coupon discount
    let discount = 0;
    if (couponCode) {
      const coupon = await prisma.coupon.findUnique({
        where: { code: couponCode, active: true },
      });
      if (coupon) {
        discount = subtotal * coupon.discount;
      }
    }

    const tax = calculateTax(subtotal - discount);
    const total = calculateTotal(subtotal - discount, tax);

    // Validate cash amount
    if (paymentType === 'CASH' && cashAmount !== undefined && cashAmount < total) {
      return apiError('Insufficient cash amount');
    }

    // Create sale transaction
    const sale = await prisma.$transaction(async (tx) => {
      // Create sale record
      const newSale = await tx.sale.create({
        data: {
          employeeId: payload.id,
          subtotal,
          tax,
          discount,
          total,
          paymentType,
          couponCode,
          items: {
            create: saleItems,
          },
        },
        include: {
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

      return newSale;
    });

    const change = paymentType === 'CASH' && cashAmount ? cashAmount - total : 0;

    return apiSuccess({
      sale,
      change: Math.round(change * 100) / 100,
    }, 201);
  } catch (error) {
    console.error('Create sale error:', error);
    return apiError('Internal server error', 500);
  }
}
