import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth.middleware';

const prisma = new PrismaClient();

export const getSchedules = async (req: AuthRequest, res: Response) => {
  try {
    const { startDate, endDate, departmentId } = req.query;

    const where: any = {};

    if (startDate) {
      where.startDate = { gte: new Date(startDate as string) };
    }

    if (endDate) {
      where.endDate = { lte: new Date(endDate as string) };
    }

    if (departmentId) {
      where.departmentId = departmentId;
    }

    const schedules = await prisma.schedule.findMany({
      where,
      include: {
        department: true,
        shifts: {
          include: {
            employee: {
              include: {
                user: {
                  select: {
                    email: true,
                  },
                },
              },
            },
          },
          orderBy: {
            startTime: 'asc',
          },
        },
      },
      orderBy: {
        startDate: 'desc',
      },
    });

    res.json(schedules);
  } catch (error) {
    console.error('Get schedules error:', error);
    res.status(500).json({ error: 'Failed to fetch schedules' });
  }
};

export const getScheduleById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const schedule = await prisma.schedule.findUnique({
      where: { id },
      include: {
        department: true,
        shifts: {
          include: {
            employee: {
              include: {
                user: {
                  select: {
                    email: true,
                  },
                },
                department: true,
              },
            },
          },
          orderBy: {
            startTime: 'asc',
          },
        },
      },
    });

    if (!schedule) {
      return res.status(404).json({ error: 'Schedule not found' });
    }

    res.json(schedule);
  } catch (error) {
    console.error('Get schedule error:', error);
    res.status(500).json({ error: 'Failed to fetch schedule' });
  }
};

export const createSchedule = async (req: AuthRequest, res: Response) => {
  try {
    const { name, startDate, endDate, departmentId, notes, shifts } = req.body;

    const schedule = await prisma.schedule.create({
      data: {
        name,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        departmentId,
        notes,
        createdBy: req.user!.id,
        shifts: shifts ? {
          create: shifts.map((shift: any) => ({
            employeeId: shift.employeeId,
            date: new Date(shift.date),
            startTime: new Date(shift.startTime),
            endTime: new Date(shift.endTime),
            breakMinutes: shift.breakMinutes || 0,
            position: shift.position,
            notes: shift.notes,
            isOpen: shift.isOpen || false,
          })),
        } : undefined,
      },
      include: {
        department: true,
        shifts: {
          include: {
            employee: true,
          },
        },
      },
    });

    res.status(201).json(schedule);
  } catch (error) {
    console.error('Create schedule error:', error);
    res.status(500).json({ error: 'Failed to create schedule' });
  }
};

export const updateSchedule = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { name, startDate, endDate, departmentId, notes } = req.body;

    const schedule = await prisma.schedule.update({
      where: { id },
      data: {
        name,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
        departmentId,
        notes,
      },
      include: {
        department: true,
        shifts: {
          include: {
            employee: true,
          },
        },
      },
    });

    res.json(schedule);
  } catch (error) {
    console.error('Update schedule error:', error);
    res.status(500).json({ error: 'Failed to update schedule' });
  }
};

export const deleteSchedule = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.schedule.delete({
      where: { id },
    });

    res.json({ message: 'Schedule deleted successfully' });
  } catch (error) {
    console.error('Delete schedule error:', error);
    res.status(500).json({ error: 'Failed to delete schedule' });
  }
};

export const publishSchedule = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const schedule = await prisma.schedule.update({
      where: { id },
      data: {
        published: true,
        publishedAt: new Date(),
      },
      include: {
        shifts: {
          include: {
            employee: {
              include: {
                user: true,
              },
            },
          },
        },
      },
    });

    // Create notifications for all employees in the schedule
    const notifications = schedule.shifts
      .filter(shift => shift.employee)
      .map(shift => ({
        userId: shift.employee!.userId,
        title: 'New Schedule Published',
        message: `A new schedule "${schedule.name}" has been published`,
        type: 'schedule',
        data: {
          scheduleId: schedule.id,
          shiftId: shift.id,
        },
      }));

    if (notifications.length > 0) {
      await prisma.notification.createMany({
        data: notifications,
      });

      // Emit socket event for real-time notification
      const io = req.app.get('io');
      notifications.forEach(notif => {
        io.to(`user_${notif.userId}`).emit('notification', notif);
      });
    }

    res.json(schedule);
  } catch (error) {
    console.error('Publish schedule error:', error);
    res.status(500).json({ error: 'Failed to publish schedule' });
  }
};

export const getMySchedule = async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      include: { employee: true },
    });

    if (!user?.employee) {
      return res.status(404).json({ error: 'Employee profile not found' });
    }

    const { startDate, endDate } = req.query;

    const where: any = {
      employeeId: user.employee.id,
    };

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
      },
      orderBy: {
        startTime: 'asc',
      },
    });

    res.json(shifts);
  } catch (error) {
    console.error('Get my schedule error:', error);
    res.status(500).json({ error: 'Failed to fetch schedule' });
  }
};
