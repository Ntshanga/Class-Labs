import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth.middleware';
import { startOfWeek, endOfWeek, eachDayOfInterval, format } from 'date-fns';

const prisma = new PrismaClient();

export const getAttendanceReport = async (req: AuthRequest, res: Response) => {
  try {
    const { startDate, endDate, employeeId, departmentId } = req.query;

    const where: any = {};

    if (startDate) {
      where.clockIn = { gte: new Date(startDate as string) };
    }

    if (endDate) {
      where.clockIn = {
        ...where.clockIn,
        lte: new Date(endDate as string),
      };
    }

    if (employeeId) {
      where.employeeId = employeeId;
    }

    const entries = await prisma.clockEntry.findMany({
      where,
      include: {
        employee: {
          include: {
            user: {
              select: { email: true },
            },
            department: true,
          },
        },
      },
    });

    // Filter by department if specified
    let filteredEntries = entries;
    if (departmentId) {
      filteredEntries = entries.filter(
        entry => entry.employee.departmentId === departmentId
      );
    }

    // Calculate totals
    const summary = filteredEntries.reduce((acc, entry) => {
      if (!entry.clockOut) return acc;

      const hours = (entry.clockOut.getTime() - entry.clockIn.getTime()) / (1000 * 60 * 60);
      const breakHours = (entry.breakMinutes || 0) / 60;
      const workedHours = hours - breakHours;

      const employeeId = entry.employeeId;
      if (!acc[employeeId]) {
        acc[employeeId] = {
          employee: entry.employee,
          totalHours: 0,
          totalBreakHours: 0,
          daysWorked: 0,
        };
      }

      acc[employeeId].totalHours += workedHours;
      acc[employeeId].totalBreakHours += breakHours;
      acc[employeeId].daysWorked += 1;

      return acc;
    }, {} as any);

    res.json({
      entries: filteredEntries,
      summary: Object.values(summary),
    });
  } catch (error) {
    console.error('Get attendance report error:', error);
    res.status(500).json({ error: 'Failed to generate attendance report' });
  }
};

export const getLaborCostReport = async (req: AuthRequest, res: Response) => {
  try {
    const { startDate, endDate, departmentId } = req.query;

    const where: any = {};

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
            department: true,
          },
        },
      },
    });

    // Filter by department if specified
    let filteredEntries = entries;
    if (departmentId) {
      filteredEntries = entries.filter(
        entry => entry.employee.departmentId === departmentId
      );
    }

    // Calculate costs
    const summary = filteredEntries.reduce((acc, entry) => {
      if (!entry.clockOut || !entry.employee.hourlyRate) return acc;

      const hours = (entry.clockOut.getTime() - entry.clockIn.getTime()) / (1000 * 60 * 60);
      const breakHours = (entry.breakMinutes || 0) / 60;
      const workedHours = hours - breakHours;
      const cost = workedHours * entry.employee.hourlyRate;

      const dept = entry.employee.department?.name || 'No Department';
      if (!acc[dept]) {
        acc[dept] = {
          department: dept,
          totalHours: 0,
          totalCost: 0,
          employeeCount: new Set(),
        };
      }

      acc[dept].totalHours += workedHours;
      acc[dept].totalCost += cost;
      acc[dept].employeeCount.add(entry.employeeId);

      return acc;
    }, {} as any);

    const result = Object.values(summary).map((item: any) => ({
      ...item,
      employeeCount: item.employeeCount.size,
    }));

    res.json({
      summary: result,
      totalCost: result.reduce((sum: number, item: any) => sum + item.totalCost, 0),
      totalHours: result.reduce((sum: number, item: any) => sum + item.totalHours, 0),
    });
  } catch (error) {
    console.error('Get labor cost report error:', error);
    res.status(500).json({ error: 'Failed to generate labor cost report' });
  }
};

export const getScheduleCoverageReport = async (req: AuthRequest, res: Response) => {
  try {
    const { startDate, endDate, departmentId } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({ error: 'Start date and end date are required' });
    }

    const start = new Date(startDate as string);
    const end = new Date(endDate as string);

    const where: any = {
      date: {
        gte: start,
        lte: end,
      },
    };

    if (departmentId) {
      where.schedule = {
        departmentId: departmentId,
      };
    }

    const shifts = await prisma.shift.findMany({
      where,
      include: {
        employee: true,
        schedule: {
          include: {
            department: true,
          },
        },
      },
    });

    // Group by day
    const days = eachDayOfInterval({ start, end });
    const coverage = days.map(day => {
      const dayShifts = shifts.filter(
        shift => format(shift.date, 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd')
      );

      const filled = dayShifts.filter(s => s.employeeId).length;
      const open = dayShifts.filter(s => s.isOpen && !s.employeeId).length;
      const total = dayShifts.length;

      return {
        date: format(day, 'yyyy-MM-dd'),
        totalShifts: total,
        filledShifts: filled,
        openShifts: open,
        coveragePercent: total > 0 ? (filled / total) * 100 : 0,
      };
    });

    res.json(coverage);
  } catch (error) {
    console.error('Get schedule coverage report error:', error);
    res.status(500).json({ error: 'Failed to generate schedule coverage report' });
  }
};

export const getTimeOffReport = async (req: AuthRequest, res: Response) => {
  try {
    const { departmentId } = req.query;

    const where: any = {};

    if (departmentId) {
      where.departmentId = departmentId;
    }

    const employees = await prisma.employee.findMany({
      where,
      include: {
        timeOffBalances: true,
        user: {
          select: { email: true },
        },
        department: true,
      },
    });

    const summary = employees.map(emp => {
      const balances = emp.timeOffBalances.reduce((acc, balance) => {
        acc[balance.type] = {
          balance: balance.balance,
          used: balance.used,
          remaining: balance.balance - balance.used,
        };
        return acc;
      }, {} as any);

      return {
        employee: {
          id: emp.id,
          firstName: emp.firstName,
          lastName: emp.lastName,
          email: emp.user.email,
          department: emp.department?.name,
        },
        balances,
      };
    });

    res.json(summary);
  } catch (error) {
    console.error('Get time off report error:', error);
    res.status(500).json({ error: 'Failed to generate time off report' });
  }
};
