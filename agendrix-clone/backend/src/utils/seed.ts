import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seed...');

  // Clear existing data
  await prisma.notification.deleteMany();
  await prisma.clockEntry.deleteMany();
  await prisma.timeOffBalance.deleteMany();
  await prisma.availability.deleteMany();
  await prisma.request.deleteMany();
  await prisma.shift.deleteMany();
  await prisma.schedule.deleteMany();
  await prisma.employee.deleteMany();
  await prisma.user.deleteMany();
  await prisma.department.deleteMany();
  await prisma.announcement.deleteMany();

  // Create departments
  const salesDept = await prisma.department.create({
    data: {
      name: 'Sales',
      description: 'Sales team',
      color: '#3b82f6',
    },
  });

  const supportDept = await prisma.department.create({
    data: {
      name: 'Customer Support',
      description: 'Customer support team',
      color: '#10b981',
    },
  });

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@company.com',
      password: adminPassword,
      role: 'ADMIN',
      employee: {
        create: {
          firstName: 'Admin',
          lastName: 'User',
          phone: '555-0100',
          position: 'Administrator',
          hireDate: new Date('2023-01-01'),
          hourlyRate: 50,
          departmentId: salesDept.id,
        },
      },
    },
  });

  // Create manager user
  const managerPassword = await bcrypt.hash('manager123', 10);
  const managerUser = await prisma.user.create({
    data: {
      email: 'manager@company.com',
      password: managerPassword,
      role: 'MANAGER',
      employee: {
        create: {
          firstName: 'Sarah',
          lastName: 'Manager',
          phone: '555-0101',
          position: 'Team Manager',
          hireDate: new Date('2023-02-01'),
          hourlyRate: 40,
          departmentId: salesDept.id,
        },
      },
    },
  });

  // Create employee users
  const employeePassword = await bcrypt.hash('employee123', 10);

  const employee1 = await prisma.user.create({
    data: {
      email: 'john.doe@company.com',
      password: employeePassword,
      role: 'EMPLOYEE',
      employee: {
        create: {
          firstName: 'John',
          lastName: 'Doe',
          phone: '555-0102',
          position: 'Sales Representative',
          hireDate: new Date('2023-03-01'),
          hourlyRate: 25,
          departmentId: salesDept.id,
        },
      },
    },
  });

  const employee2 = await prisma.user.create({
    data: {
      email: 'jane.smith@company.com',
      password: employeePassword,
      role: 'EMPLOYEE',
      employee: {
        create: {
          firstName: 'Jane',
          lastName: 'Smith',
          phone: '555-0103',
          position: 'Sales Representative',
          hireDate: new Date('2023-03-15'),
          hourlyRate: 25,
          departmentId: salesDept.id,
        },
      },
    },
  });

  const employee3 = await prisma.user.create({
    data: {
      email: 'mike.johnson@company.com',
      password: employeePassword,
      role: 'EMPLOYEE',
      employee: {
        create: {
          firstName: 'Mike',
          lastName: 'Johnson',
          phone: '555-0104',
          position: 'Support Specialist',
          hireDate: new Date('2023-04-01'),
          hourlyRate: 22,
          departmentId: supportDept.id,
        },
      },
    },
  });

  // Create time off balances
  const employees = [
    await prisma.employee.findUnique({ where: { userId: employee1.id } }),
    await prisma.employee.findUnique({ where: { userId: employee2.id } }),
    await prisma.employee.findUnique({ where: { userId: employee3.id } }),
  ];

  for (const emp of employees) {
    if (emp) {
      await prisma.timeOffBalance.createMany({
        data: [
          {
            employeeId: emp.id,
            type: 'vacation',
            balance: 80,
            used: 16,
            accrualRate: 3.08,
          },
          {
            employeeId: emp.id,
            type: 'sick',
            balance: 40,
            used: 8,
            accrualRate: 1.54,
          },
        ],
      });
    }
  }

  // Create a schedule
  const schedule = await prisma.schedule.create({
    data: {
      name: 'Week of ' + new Date().toLocaleDateString(),
      startDate: new Date(),
      endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      departmentId: salesDept.id,
      createdBy: adminUser.id,
      published: true,
      publishedAt: new Date(),
    },
  });

  // Create some shifts
  const emp1 = employees[0];
  const emp2 = employees[1];

  if (emp1 && emp2) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < 5; i++) {
      const shiftDate = new Date(today);
      shiftDate.setDate(today.getDate() + i);

      const startTime = new Date(shiftDate);
      startTime.setHours(9, 0, 0, 0);

      const endTime = new Date(shiftDate);
      endTime.setHours(17, 0, 0, 0);

      await prisma.shift.create({
        data: {
          scheduleId: schedule.id,
          employeeId: emp1.id,
          date: shiftDate,
          startTime,
          endTime,
          breakMinutes: 30,
          position: 'Sales Representative',
          status: 'SCHEDULED',
        },
      });

      const startTime2 = new Date(shiftDate);
      startTime2.setHours(13, 0, 0, 0);

      const endTime2 = new Date(shiftDate);
      endTime2.setHours(21, 0, 0, 0);

      await prisma.shift.create({
        data: {
          scheduleId: schedule.id,
          employeeId: emp2.id,
          date: shiftDate,
          startTime: startTime2,
          endTime: endTime2,
          breakMinutes: 30,
          position: 'Sales Representative',
          status: 'SCHEDULED',
        },
      });
    }
  }

  console.log('Seed completed successfully!');
  console.log('\nDefault login credentials:');
  console.log('Admin: admin@company.com / admin123');
  console.log('Manager: manager@company.com / manager123');
  console.log('Employee: john.doe@company.com / employee123');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
