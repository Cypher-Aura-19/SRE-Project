import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { verifyToken, getTokenFromHeader, hashPassword } from '@/lib/auth';
import { employeeUpdateSchema } from '@/lib/validation';
import { apiError, apiSuccess } from '@/lib/utils';

type Params = { params: { id: string } };

// GET single employee
export async function GET(request: NextRequest, { params }: Params) {
  try {
    const token = getTokenFromHeader(request.headers.get('authorization'));
    if (!token) return apiError('Unauthorized', 401);

    const payload = verifyToken(token);
    if (!payload) return apiError('Invalid token', 401);

    const employee = await prisma.employee.findUnique({
      where: { id: parseInt(params.id) },
      select: {
        id: true,
        username: true,
        name: true,
        position: true,
        createdAt: true,
      },
    });

    if (!employee) return apiError('Employee not found', 404);

    return apiSuccess(employee);
  } catch (error) {
    console.error('Get employee error:', error);
    return apiError('Internal server error', 500);
  }
}

// PUT update employee (Admin only)
export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const token = getTokenFromHeader(request.headers.get('authorization'));
    if (!token) return apiError('Unauthorized', 401);

    const payload = verifyToken(token);
    if (!payload || payload.position !== 'Admin') {
      return apiError('Admin access required', 403);
    }

    const body = await request.json();
    const parsed = employeeUpdateSchema.safeParse(body);
    
    if (!parsed.success) {
      return apiError(parsed.error.errors[0].message);
    }

    const updateData: Record<string, unknown> = {};
    if (parsed.data.name) updateData.name = parsed.data.name;
    if (parsed.data.position) updateData.position = parsed.data.position;
    if (parsed.data.password) {
      updateData.password = await hashPassword(parsed.data.password);
    }

    const employee = await prisma.employee.update({
      where: { id: parseInt(params.id) },
      data: updateData,
      select: {
        id: true,
        username: true,
        name: true,
        position: true,
      },
    });

    return apiSuccess(employee);
  } catch (error) {
    console.error('Update employee error:', error);
    return apiError('Internal server error', 500);
  }
}

// DELETE employee (Admin only)
export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    const token = getTokenFromHeader(request.headers.get('authorization'));
    if (!token) return apiError('Unauthorized', 401);

    const payload = verifyToken(token);
    if (!payload || payload.position !== 'Admin') {
      return apiError('Admin access required', 403);
    }

    await prisma.employee.delete({
      where: { id: parseInt(params.id) },
    });

    return apiSuccess({ message: 'Employee deleted successfully' });
  } catch (error) {
    console.error('Delete employee error:', error);
    return apiError('Internal server error', 500);
  }
}
