import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { verifyToken, getTokenFromHeader } from '@/lib/auth';
import { apiError, apiSuccess } from '@/lib/utils';

export async function POST(request: NextRequest) {
  try {
    const token = getTokenFromHeader(request.headers.get('authorization'));
    if (!token) return apiError('Unauthorized', 401);

    const payload = verifyToken(token);
    if (!payload) return apiError('Invalid token', 401);

    // Log the logout
    await prisma.employeeLog.create({
      data: {
        employeeId: payload.id,
        action: 'LOGOUT',
      },
    });

    return apiSuccess({ message: 'Logged out successfully' });
  } catch (error) {
    console.error('Logout error:', error);
    return apiError('Internal server error', 500);
  }
}
