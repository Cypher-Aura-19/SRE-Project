import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { verifyToken, getTokenFromHeader } from '@/lib/auth';
import { apiError, apiSuccess, getDaysLate, calculateLateFee } from '@/lib/utils';

// GET all returns
export async function GET(request: NextRequest) {
  try {
    const token = getTokenFromHeader(request.headers.get('authorization'));
    if (!token) return apiError('Unauthorized', 401);

    const payload = verifyToken(token);
    if (!payload) return apiError('Invalid token', 401);

    const returns = await prisma.return.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return apiSuccess(returns);
  } catch (error) {
    console.error('Get returns error:', error);
    return apiError('Internal server error', 500);
  }
}

// POST process rental return
export async function POST(request: NextRequest) {
  try {
    const token = getTokenFromHeader(request.headers.get('authorization'));
    if (!token) return apiError('Unauthorized', 401);

    const payload = verifyToken(token);
    if (!payload) return apiError('Invalid token', 401);

    const body = await request.json();
    const { rentalId, reason } = body;

    if (reason === 'RENTAL_RETURN') {
      if (!rentalId) {
        return apiError('Rental ID is required for rental returns');
      }

      const rental = await prisma.rental.findUnique({
        where: { id: rentalId },
        include: { items: { include: { item: true } } },
      });

      if (!rental) {
        return apiError('Rental not found', 404);
      }

      if (rental.status === 'RETURNED') {
        return apiError('Rental already returned');
      }

      // Calculate late fees
      const daysLate = getDaysLate(rental.dueDate);
      let totalLateFee = 0;

      for (const rentalItem of rental.items) {
        if (!rentalItem.returned) {
          const lateFee = calculateLateFee(daysLate, rentalItem.price * rentalItem.quantity);
          totalLateFee += lateFee;
        }
      }

      // Process return
      const result = await prisma.$transaction(async (tx) => {
        // Update rental status
        await tx.rental.update({
          where: { id: rentalId },
          data: {
            status: 'RETURNED',
            returnedAt: new Date(),
            lateFee: totalLateFee,
          },
        });

        // Mark all items as returned
        await tx.rentalItem.updateMany({
          where: { rentalId },
          data: { returned: true },
        });

        // Restore inventory
        for (const rentalItem of rental.items) {
          await tx.item.update({
            where: { id: rentalItem.itemId },
            data: { quantity: { increment: rentalItem.quantity } },
          });
        }

        // Create return record
        const returnRecord = await tx.return.create({
          data: {
            rentalId,
            reason: 'RENTAL_RETURN',
            refund: 0, // No refund for rentals, but may have late fee
          },
        });

        return { returnRecord, lateFee: totalLateFee, daysLate };
      });

      return apiSuccess({
        message: 'Rental returned successfully',
        daysLate: result.daysLate,
        lateFee: result.lateFee,
        return: result.returnRecord,
      });
    }

    // Handle unsatisfactory item returns
    if (reason === 'UNSATISFACTORY') {
      const { items } = body;
      
      if (!items || items.length === 0) {
        return apiError('Items are required for unsatisfactory returns');
      }

      // Fetch items
      const itemIds = items.map((i: { itemId: number }) => i.itemId);
      const dbItems = await prisma.item.findMany({
        where: { id: { in: itemIds } },
      });

      // Calculate refund
      let refund = 0;
      for (const returnItem of items) {
        const dbItem = dbItems.find(i => i.id === returnItem.itemId);
        if (dbItem) {
          refund += dbItem.price * returnItem.quantity;
        }
      }

      // Process return
      const result = await prisma.$transaction(async (tx) => {
        // Restore inventory
        for (const returnItem of items) {
          await tx.item.update({
            where: { id: returnItem.itemId },
            data: { quantity: { increment: returnItem.quantity } },
          });
        }

        // Create return record
        const returnRecord = await tx.return.create({
          data: {
            reason: 'UNSATISFACTORY',
            refund,
          },
        });

        return returnRecord;
      });

      return apiSuccess({
        message: 'Items returned successfully',
        refund,
        return: result,
      });
    }

    return apiError('Invalid return reason');
  } catch (error) {
    console.error('Process return error:', error);
    return apiError('Internal server error', 500);
  }
}
