import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { verifyToken, getTokenFromHeader } from '@/lib/auth';
import { apiError, apiSuccess } from '@/lib/utils';

// GET all coupons (read-only for reference)
export async function GET(request: NextRequest) {
  try {
    const token = getTokenFromHeader(request.headers.get('authorization'));
    if (!token) return apiError('Unauthorized', 401);

    const payload = verifyToken(token);
    if (!payload) return apiError('Invalid token', 401);

    const coupons = await prisma.coupon.findMany({
      where: { active: true },
      select: { code: true }, // Only return codes, not discount values
      orderBy: { code: 'asc' },
    });

    return apiSuccess(coupons);
  } catch (error) {
    console.error('Get coupons error:', error);
    return apiError('Internal server error', 500);
  }
}

// Note: Coupon creation removed to match legacy system
// Legacy POS had pre-defined coupons (C001-C200) with fixed 10% discount
