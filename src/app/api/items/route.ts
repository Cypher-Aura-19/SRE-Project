import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { verifyToken, getTokenFromHeader } from '@/lib/auth';
import { apiError, apiSuccess } from '@/lib/utils';

// GET all items (read-only - matches legacy system behavior)
export async function GET(request: NextRequest) {
  try {
    const token = getTokenFromHeader(request.headers.get('authorization'));
    if (!token) return apiError('Unauthorized', 401);

    const payload = verifyToken(token);
    if (!payload) return apiError('Invalid token', 401);

    const { searchParams } = new URL(request.url);
    const isRental = searchParams.get('rental');

    const where = isRental !== null ? { isRental: isRental === 'true' } : {};

    const items = await prisma.item.findMany({
      where,
      orderBy: { id: 'asc' },
    });

    return apiSuccess(items);
  } catch (error) {
    console.error('Get items error:', error);
    return apiError('Internal server error', 500);
  }
}

// Note: Item creation/update/deletion removed to match legacy system
// Legacy POS only read items from database files - no admin item management
