import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth.middleware';

const prisma = new PrismaClient();

export const clockIn = async (req: AuthRequest, res: Response) => {
  try {
    const { location, notes } = req.body;

    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      include: { employee: true },
    });

    if (!user?.employee) {
      return res.status(404).json({ error: 'Employee profile not found' });
    }

    // Check if already clocked in
    const existingEntry = await prisma.clockEntry.findFirst({
      where: {
        employeeId: user.employee.id,
        clockOut: null,
      },
    });

    if (existingEntry) {
      return res.status(400).json({ error: 'Already clocked in' });
    }

    const entry = await prisma.clockEntry.create({
      data: {
        employeeId: user.employee.id,
        clockIn: new Date(),
        location,
        notes,
      },
      include: {
        employee: {
          include: {
            user: {
              select: { email: true },
            },
          },
        },
      },
    });

    res.status(201).json(entry);
  } catch (error) {
    console.error('Clock in error:', error);
    res.status(500).json({ error: 'Failed to clock in' });
  }
};

export const clockOut = async (req: AuthRequest, res: Response) => {
  try {
    const { breakMinutes, notes } = req.body;

    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      include: { employee: true },
    });

    if (!user?.employee) {
      return res.status(404).json({ error: 'Employee profile not found' });
    }

    // Find active clock entry
    const entry = await prisma.clockEntry.findFirst({
      where: {
        employeeId: user.employee.id,
        clockOut: null,
      },
    });

    if (!entry) {
      return res.status(400).json({ error: 'Not clocked in' });
    }

    const updated = await prisma.clockEntry.update({
      where: { id: entry.id },
      data: {
        clockOut: new Date(),
        breakMinutes,
        notes: notes || entry.notes,
      },
      include: {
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
    console.error('Clock out error:', error);
    res.status(500).json({ error: 'Failed to clock out' });
  }
};

export const getClockStatus = async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      include: { employee: true },
    });

    if (!user?.employee) {
      return res.status(404).json({ error: 'Employee profile not found' });
    }

    const activeEntry = await prisma.clockEntry.findFirst({
      where: {
        employeeId: user.employee.id,
        clockOut: null,
      },
    });

    res.json({
      isClockedIn: !!activeEntry,
      entry: activeEntry,
    });
  } catch (error) {
    console.error('Get clock status error:', error);
    res.status(500).json({ error: 'Failed to get clock status' });
  }
};

export const getClockEntries = async (req: AuthRequest, res: Response) => {
  try {
    const { employeeId, startDate, endDate } = req.query;

    const where: any = {};

    if (employeeId) {
      where.employeeId = employeeId;
    } else {
      // If no employeeId, get for current user
      const user = await prisma.user.findUnique({
        where: { id: req.user!.id },
        include: { employee: true },
      });

      if (!user?.employee) {
        return res.status(404).json({ error: 'Employee profile not found' });
      }

      where.employeeId = user.employee.id;
    }

    if (startDate) {
      where.clockIn = { gte: new Date(startDate as string) };
    }

    if (endDate) {
      where.clockIn = {
        ...where.clockIn,
        lte: new Date(endDate as string),
      };
    }

    const entries = await prisma.clockEntry.findMany({
      where,
      include: {
        employee: {
          include: {
            user: {
              select: { email: true },
            },
          },
        },
      },
      orderBy: {
        clockIn: 'desc',
      },
    });

    res.json(entries);
  } catch (error) {
    console.error('Get clock entries error:', error);
    res.status(500).json({ error: 'Failed to fetch clock entries' });
  }
};

export const approveClockEntry = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const entry = await prisma.clockEntry.update({
      where: { id },
      data: {
        approved: true,
        approvedBy: req.user!.id,
      },
      include: {
        employee: {
          include: {
            user: {
              select: { email: true },
            },
          },
        },
      },
    });

    res.json(entry);
  } catch (error) {
    console.error('Approve entry error:', error);
    res.status(500).json({ error: 'Failed to approve entry' });
  }
};
