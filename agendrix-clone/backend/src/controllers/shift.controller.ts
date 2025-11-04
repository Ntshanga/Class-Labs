import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth.middleware';

const prisma = new PrismaClient();

export const getShifts = async (req: AuthRequest, res: Response) => {
  try {
    const { scheduleId, employeeId, startDate, endDate, isOpen } = req.query;

    const where: any = {};

    if (scheduleId) {
      where.scheduleId = scheduleId;
    }

    if (employeeId) {
      where.employeeId = employeeId;
    }

    if (isOpen !== undefined) {
      where.isOpen = isOpen === 'true';
    }

    if (startDate) {
      where.date = { gte: new Date(startDate as string) };
    }

    if (endDate) {
      where.date = {
        ...where.date,
        lte: new Date(endDate as string),
      };
    }

    const shifts = await prisma.shift.findMany({
      where,
      include: {
        schedule: true,
        employee: {
          include: {
            user: {
              select: { email: true },
            },
          },
        },
      },
      orderBy: {
        startTime: 'asc',
      },
    });

    res.json(shifts);
  } catch (error) {
    console.error('Get shifts error:', error);
    res.status(500).json({ error: 'Failed to fetch shifts' });
  }
};

export const createShift = async (req: AuthRequest, res: Response) => {
  try {
    const { scheduleId, employeeId, date, startTime, endTime, breakMinutes, position, notes, isOpen } = req.body;

    const shift = await prisma.shift.create({
      data: {
        scheduleId,
        employeeId,
        date: new Date(date),
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        breakMinutes: breakMinutes || 0,
        position,
        notes,
        isOpen: isOpen || false,
      },
      include: {
        schedule: true,
        employee: {
          include: {
            user: {
              select: { email: true },
            },
          },
        },
      },
    });

    res.status(201).json(shift);
  } catch (error) {
    console.error('Create shift error:', error);
    res.status(500).json({ error: 'Failed to create shift' });
  }
};

export const updateShift = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { employeeId, date, startTime, endTime, breakMinutes, position, notes, status, isOpen } = req.body;

    const shift = await prisma.shift.update({
      where: { id },
      data: {
        employeeId,
        date: date ? new Date(date) : undefined,
        startTime: startTime ? new Date(startTime) : undefined,
        endTime: endTime ? new Date(endTime) : undefined,
        breakMinutes,
        position,
        notes,
        status,
        isOpen,
      },
      include: {
        schedule: true,
        employee: {
          include: {
            user: {
              select: { email: true },
            },
          },
        },
      },
    });

    res.json(shift);
  } catch (error) {
    console.error('Update shift error:', error);
    res.status(500).json({ error: 'Failed to update shift' });
  }
};

export const deleteShift = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.shift.delete({
      where: { id },
    });

    res.json({ message: 'Shift deleted successfully' });
  } catch (error) {
    console.error('Delete shift error:', error);
    res.status(500).json({ error: 'Failed to delete shift' });
  }
};

export const claimOpenShift = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      include: { employee: true },
    });

    if (!user?.employee) {
      return res.status(404).json({ error: 'Employee profile not found' });
    }

    const shift = await prisma.shift.findUnique({
      where: { id },
    });

    if (!shift) {
      return res.status(404).json({ error: 'Shift not found' });
    }

    if (!shift.isOpen) {
      return res.status(400).json({ error: 'Shift is not open' });
    }

    if (shift.employeeId) {
      return res.status(400).json({ error: 'Shift already claimed' });
    }

    const updated = await prisma.shift.update({
      where: { id },
      data: {
        employeeId: user.employee.id,
        isOpen: false,
        status: 'CONFIRMED',
      },
      include: {
        schedule: true,
        employee: {
          include: {
            user: {
              select: { email: true },
            },
          },
        },
      },
    });

    res.json(updated);
  } catch (error) {
    console.error('Claim shift error:', error);
    res.status(500).json({ error: 'Failed to claim shift' });
  }
};
