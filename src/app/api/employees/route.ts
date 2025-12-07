import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { verifyToken, getTokenFromHeader, hashPassword } from '@/lib/auth';
import { employeeSchema } from '@/lib/validation';
import { apiError, apiSuccess } from '@/lib/utils';

// GET all employees (Admin only)
export async function GET(request: NextRequest) {
  try {
    const token = getTokenFromHeader(request.headers.get('authorization'));
    if (!token) return apiError('Unauthorized', 401);

    const payload = verifyToken(token);
    if (!payload || payload.position !== 'Admin') {
      return apiError('Admin access required', 403);
    }

    const employees = await prisma.employee.findMany({
      select: {
        id: true,
        username: true,
        name: true,
        position: true,
        createdAt: true,
      },
      orderBy: { id: 'asc' },
    });

    return apiSuccess(employees);
  } catch (error) {
    console.error('Get employees error:', error);
    return apiError('Internal server error', 500);
  }
}

// POST create new employee (Admin only)
export async function POST(request: NextRequest) {
  try {
    const token = getTokenFromHeader(request.headers.get('authorization'));
    if (!token) return apiError('Unauthorized', 401);

    const payload = verifyToken(token);
    if (!payload || payload.position !== 'Admin') {
      return apiError('Admin access required', 403);
    }

    const body = await request.json();
    const parsed = employeeSchema.safeParse(body);
    
    if (!parsed.success) {
      return apiError(parsed.error.errors[0].message);
    }

    // Generate username - use provided username or generate numeric ID (legacy format: 110001, 110002, etc.)
    let username = parsed.data.username;
    
    if (!username) {
      // Find the highest existing numeric username and increment
      const employees = await prisma.employee.findMany({
        select: { username: true },
        orderBy: { username: 'desc' },
      });
      
      let maxId = 110000;
      for (const emp of employees) {
        const numId = parseInt(emp.username, 10);
        if (!isNaN(numId) && numId > maxId) {
          maxId = numId;
        }
      }
      username = String(maxId + 1);
    }
    
    // Check if username already exists
    const existing = await prisma.employee.findUnique({ where: { username } });
    if (existing) {
      return apiError('Username already exists');
    }

    const hashedPassword = await hashPassword(parsed.data.password);

    const employee = await prisma.employee.create({
      data: {
        username,
        name: parsed.data.name,
        password: hashedPassword,
        position: parsed.data.position,
      },
      select: {
        id: true,
        username: true,
        name: true,
        position: true,
      },
    });

    return apiSuccess(employee, 201);
  } catch (error) {
    console.error('Create employee error:', error);
    return apiError('Internal server error', 500);
  }
}
