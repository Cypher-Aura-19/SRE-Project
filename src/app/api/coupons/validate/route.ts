import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { verifyToken, getTokenFromHeader } from '@/lib/auth';
import { apiError, apiSuccess } from '@/lib/utils';

// POST validate coupon code
// Matches legacy system: C001-C200 with fixed 10% discount
export async function POST(request: NextRequest) {
  try {
    const token = getTokenFromHeader(request.headers.get('authorization'));
    if (!token) return apiError('Unauthorized', 401);

    const payload = verifyToken(token);
    if (!payload) return apiError('Invalid token', 401);

    const body = await request.json();
    const { code } = body;

    if (!code) {
      return apiSuccess({ valid: false });
    }

    const coupon = await prisma.coupon.findUnique({
      where: { code: code.toUpperCase(), active: true },
    });

    if (!coupon) {
      return apiSuccess({ valid: false });
    }

    return apiSuccess({
      valid: true,
      discount: coupon.discount, // 0.10 = 10% discount (matches legacy)
    });
  } catch (error) {
    console.error('Validate coupon error:', error);
    return apiError('Internal server error', 500);
  }
}
