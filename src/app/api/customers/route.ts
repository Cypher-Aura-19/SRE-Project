import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { verifyToken, getTokenFromHeader } from '@/lib/auth';
import { customerSchema } from '@/lib/validation';
import { apiError, apiSuccess, validatePhone } from '@/lib/utils';

// GET all customers or search by phone
export async function GET(request: NextRequest) {
  try {
    const token = getTokenFromHeader(request.headers.get('authorization'));
    if (!token) return apiError('Unauthorized', 401);

    const payload = verifyToken(token);
    if (!payload) return apiError('Invalid token', 401);

    const { searchParams } = new URL(request.url);
    const phone = searchParams.get('phone');

    if (phone) {
      const customer = await prisma.customer.findUnique({
        where: { phone },
        include: {
          rentals: {
            where: { status: 'ACTIVE' },
            include: { items: { include: { item: true } } },
          },
        },
      });

      if (!customer) {
        return apiSuccess({ exists: false });
      }

      return apiSuccess({ exists: true, customer });
    }

    const customers = await prisma.customer.findMany({
      include: {
        _count: { select: { rentals: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return apiSuccess(customers);
  } catch (error) {
    console.error('Get customers error:', error);
    return apiError('Internal server error', 500);
  }
}

// POST create new customer
export async function POST(request: NextRequest) {
  try {
    const token = getTokenFromHeader(request.headers.get('authorization'));
    if (!token) return apiError('Unauthorized', 401);

    const payload = verifyToken(token);
    if (!payload) return apiError('Invalid token', 401);

    const body = await request.json();
    const parsed = customerSchema.safeParse(body);
    
    if (!parsed.success) {
      return apiError(parsed.error.errors[0].message);
    }

    if (!validatePhone(parsed.data.phone)) {
      return apiError('Invalid phone number format');
    }

    const existing = await prisma.customer.findUnique({
      where: { phone: parsed.data.phone },
    });

    if (existing) {
      return apiError('Customer with this phone already exists');
    }

    const customer = await prisma.customer.create({
      data: { phone: parsed.data.phone },
    });

    return apiSuccess(customer, 201);
  } catch (error) {
    console.error('Create customer error:', error);
    return apiError('Internal server error', 500);
  }
}
