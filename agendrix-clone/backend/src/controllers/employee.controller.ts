import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth.middleware';

const prisma = new PrismaClient();

export const getEmployees = async (req: AuthRequest, res: Response) => {
  try {
    const { departmentId, status } = req.query;

    const where: any = {};

    if (departmentId) {
      where.departmentId = departmentId;
    }

    if (status) {
      where.status = status;
    }

    const employees = await prisma.employee.findMany({
      where,
      include: {
        user: {
          select: {
            email: true,
            role: true,
          },
        },
        department: true,
        timeOffBalances: true,
      },
      orderBy: {
        lastName: 'asc',
      },
    });

    res.json(employees);
  } catch (error) {
    console.error('Get employees error:', error);
    res.status(500).json({ error: 'Failed to fetch employees' });
  }
};

export const getEmployeeById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const employee = await prisma.employee.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            email: true,
            role: true,
          },
        },
        department: true,
        timeOffBalances: true,
        availabilities: true,
      },
    });

    if (!employee) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    res.json(employee);
  } catch (error) {
    console.error('Get employee error:', error);
    res.status(500).json({ error: 'Failed to fetch employee' });
  }
};

export const updateEmployee = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { firstName, lastName, phone, position, hourlyRate, departmentId, status } = req.body;

    const employee = await prisma.employee.update({
      where: { id },
      data: {
        firstName,
        lastName,
        phone,
        position,
        hourlyRate,
        departmentId,
        status,
      },
      include: {
        user: {
          select: {
            email: true,
            role: true,
          },
        },
        department: true,
      },
    });

    res.json(employee);
  } catch (error) {
    console.error('Update employee error:', error);
    res.status(500).json({ error: 'Failed to update employee' });
  }
};

export const deleteEmployee = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const employee = await prisma.employee.findUnique({
      where: { id },
    });

    if (!employee) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    // Delete user (cascades to employee)
    await prisma.user.delete({
      where: { id: employee.userId },
    });

    res.json({ message: 'Employee deleted successfully' });
  } catch (error) {
    console.error('Delete employee error:', error);
    res.status(500).json({ error: 'Failed to delete employee' });
  }
};

export const getEmployeeAvailability = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const availabilities = await prisma.availability.findMany({
      where: { employeeId: id },
      orderBy: { dayOfWeek: 'asc' },
    });

    res.json(availabilities);
  } catch (error) {
    console.error('Get availability error:', error);
    res.status(500).json({ error: 'Failed to fetch availability' });
  }
};

export const updateEmployeeAvailability = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { availabilities } = req.body;

    // Delete existing availabilities
    await prisma.availability.deleteMany({
      where: { employeeId: id },
    });

    // Create new availabilities
    const created = await prisma.availability.createMany({
      data: availabilities.map((av: any) => ({
        employeeId: id,
        dayOfWeek: av.dayOfWeek,
        startTime: av.startTime,
        endTime: av.endTime,
        isAvailable: av.isAvailable,
      })),
    });

    const updated = await prisma.availability.findMany({
      where: { employeeId: id },
      orderBy: { dayOfWeek: 'asc' },
    });

    res.json(updated);
  } catch (error) {
    console.error('Update availability error:', error);
    res.status(500).json({ error: 'Failed to update availability' });
  }
};
