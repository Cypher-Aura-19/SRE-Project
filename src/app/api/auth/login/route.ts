import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { generateToken, comparePassword } from '@/lib/auth';
import { loginSchema } from '@/lib/validation';
import { apiError, apiSuccess } from '@/lib/utils';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    
    if (!parsed.success) {
      return apiError(parsed.error.errors[0].message);
    }

    const { username, password } = parsed.data;

    const employee = await prisma.employee.findUnique({
      where: { username },
    });

    if (!employee) {
      return apiError('Invalid credentials', 401);
    }

    const validPassword = await comparePassword(password, employee.password);
    if (!validPassword) {
      return apiError('Invalid credentials', 401);
    }

    // Log the login
    await prisma.employeeLog.create({
      data: {
        employeeId: employee.id,
        action: 'LOGIN',
      },
    });

    const token = generateToken({
      id: employee.id,
      username: employee.username,
      name: employee.name,
      position: employee.position as 'Admin' | 'Cashier',
    });

    return apiSuccess({
      token,
      employee: {
        id: employee.id,
        username: employee.username,
        name: employee.name,
        position: employee.position,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return apiError('Internal server error', 500);
  }
}
