import { Response } from 'express';
import { PrismaClient, RequestStatus } from '@prisma/client';
import { AuthRequest } from '../middleware/auth.middleware';

const prisma = new PrismaClient();

export const getRequests = async (req: AuthRequest, res: Response) => {
  try {
    const { status, type, employeeId } = req.query;

    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (type) {
      where.type = type;
    }

    if (employeeId) {
      where.employeeId = employeeId;
    } else if (req.user!.role === 'EMPLOYEE') {
      // Employees only see their own requests
      const user = await prisma.user.findUnique({
        where: { id: req.user!.id },
        include: { employee: true },
      });

      if (user?.employee) {
        where.employeeId = user.employee.id;
      }
    }

    const requests = await prisma.request.findMany({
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
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json(requests);
  } catch (error) {
    console.error('Get requests error:', error);
    res.status(500).json({ error: 'Failed to fetch requests' });
  }
};

export const getRequestById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const request = await prisma.request.findUnique({
      where: { id },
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

    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }

    res.json(request);
  } catch (error) {
    console.error('Get request error:', error);
    res.status(500).json({ error: 'Failed to fetch request' });
  }
};

export const createRequest = async (req: AuthRequest, res: Response) => {
  try {
    const { type, startDate, endDate, reason, notes, targetShiftId, targetEmployeeId } = req.body;

    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      include: { employee: true },
    });

    if (!user?.employee) {
      return res.status(404).json({ error: 'Employee profile not found' });
    }

    const request = await prisma.request.create({
      data: {
        employeeId: user.employee.id,
        type,
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : null,
        reason,
        notes,
        targetShiftId,
        targetEmployeeId,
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

    // Create notification for managers
    const managers = await prisma.user.findMany({
      where: {
        role: { in: ['ADMIN', 'MANAGER'] },
      },
    });

    const notifications = managers.map(manager => ({
      userId: manager.id,
      title: 'New Request',
      message: `${user.employee!.firstName} ${user.employee!.lastName} submitted a ${type.toLowerCase().replace('_', ' ')} request`,
      type: 'request',
      data: {
        requestId: request.id,
      },
    }));

    await prisma.notification.createMany({
      data: notifications,
    });

    // Emit socket event
    const io = req.app.get('io');
    notifications.forEach(notif => {
      io.to(`user_${notif.userId}`).emit('notification', notif);
    });

    res.status(201).json(request);
  } catch (error) {
    console.error('Create request error:', error);
    res.status(500).json({ error: 'Failed to create request' });
  }
};

export const updateRequestStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { status, reviewNotes } = req.body;

    const request = await prisma.request.update({
      where: { id },
      data: {
        status: status as RequestStatus,
        reviewedBy: req.user!.id,
        reviewedAt: new Date(),
        reviewNotes,
      },
      include: {
        employee: {
          include: {
            user: true,
          },
        },
      },
    });

    // Notify employee
    await prisma.notification.create({
      data: {
        userId: request.employee.userId,
        title: `Request ${status}`,
        message: `Your ${request.type.toLowerCase().replace('_', ' ')} request has been ${status.toLowerCase()}`,
        type: 'request',
        data: {
          requestId: request.id,
        },
      },
    });

    // Emit socket event
    const io = req.app.get('io');
    io.to(`user_${request.employee.userId}`).emit('notification', {
      title: `Request ${status}`,
      message: `Your request has been ${status.toLowerCase()}`,
    });

    res.json(request);
  } catch (error) {
    console.error('Update request error:', error);
    res.status(500).json({ error: 'Failed to update request' });
  }
};

export const deleteRequest = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.request.delete({
      where: { id },
    });

    res.json({ message: 'Request deleted successfully' });
  } catch (error) {
    console.error('Delete request error:', error);
    res.status(500).json({ error: 'Failed to delete request' });
  }
};
