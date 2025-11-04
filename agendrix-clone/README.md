# Agendrix Clone - Employee Scheduling & Workforce Management

A full-featured employee scheduling and workforce management application inspired by Agendrix.

## Features

### 🗓️ Employee Scheduling
- Create and manage work schedules
- Drag-and-drop schedule builder
- Publish schedules to employees
- Open shift notifications
- Recurring shift templates

### ⏱️ Time & Attendance
- Digital punch clock
- Automated timesheet generation
- GPS-based clock-in/out
- Break time tracking
- Overtime calculation

### 📋 Request Management
- Leave requests
- Shift swap requests
- Availability submissions
- Time-off balance tracking
- Approval workflows

### 💬 Communication
- Team messaging
- Schedule notifications
- Announcement broadcasts
- Push notifications

### 👥 HR Management
- Employee profiles
- Document management
- Onboarding workflows
- Department organization
- Role-based permissions

### 📊 Reports & Analytics
- Attendance reports
- Labor cost analysis
- Schedule coverage
- Time-off summaries
- Custom reports

## Tech Stack

### Backend
- **Node.js** with **Express**
- **TypeScript** for type safety
- **PostgreSQL** database
- **Prisma** ORM
- **JWT** authentication
- **Socket.io** for real-time features

### Frontend
- **React 18** with **TypeScript**
- **Vite** for fast builds
- **Tailwind CSS** for styling
- **React Router** for navigation
- **React Query** for data fetching
- **Zustand** for state management
- **React DnD** for drag-and-drop

## Project Structure

```
agendrix-clone/
├── backend/                 # Backend API
│   ├── src/
│   │   ├── controllers/    # Route controllers
│   │   ├── models/         # Database models
│   │   ├── routes/         # API routes
│   │   ├── middleware/     # Express middleware
│   │   ├── services/       # Business logic
│   │   ├── utils/          # Utilities
│   │   └── index.ts        # Entry point
│   ├── prisma/             # Database schemas
│   └── package.json
│
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── pages/         # Page components
│   │   ├── hooks/         # Custom hooks
│   │   ├── services/      # API services
│   │   ├── store/         # State management
│   │   ├── types/         # TypeScript types
│   │   └── App.tsx        # Main app
│   └── package.json
│
└── README.md              # This file
```

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- PostgreSQL 14+
- Git

### Installation

1. **Clone or extract the project**
```bash
cd agendrix-clone
```

2. **Install Backend Dependencies**
```bash
cd backend
npm install
```

3. **Setup Database**
```bash
# Create .env file
cp .env.example .env

# Update .env with your database credentials:
DATABASE_URL="postgresql://username:password@localhost:5432/agendrix"
JWT_SECRET="your-secret-key-here"
PORT=5000

# Run migrations
npx prisma migrate dev
npx prisma generate

# Seed sample data (optional)
npm run seed
```

4. **Install Frontend Dependencies**
```bash
cd ../frontend
npm install
```

5. **Configure Frontend**
```bash
# Create .env file
cp .env.example .env

# Update .env:
VITE_API_URL=http://localhost:5000/api
```

### Running the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
Backend will run on http://localhost:5000

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
Frontend will run on http://localhost:3000

### Default Login Credentials
After seeding:
- **Admin:** admin@company.com / admin123
- **Manager:** manager@company.com / manager123
- **Employee:** employee@company.com / employee123

## Usage Guide

### For Managers/Admins

1. **Creating Schedules**
   - Navigate to "Schedules" page
   - Click "New Schedule"
   - Drag employees to time slots
   - Publish to notify employees

2. **Managing Time Off**
   - Go to "Requests" page
   - Review pending requests
   - Approve or deny with notes

3. **Viewing Reports**
   - Access "Reports" section
   - Select report type
   - Choose date range
   - Export as needed

### For Employees

1. **Viewing Schedule**
   - Dashboard shows upcoming shifts
   - Calendar view for full schedule
   - Receive notifications for changes

2. **Requesting Time Off**
   - Click "Request Time Off"
   - Select dates and reason
   - Submit for approval

3. **Clocking In/Out**
   - Use "Clock In" button
   - System tracks time automatically
   - Review timesheets weekly

## API Documentation

Once running, visit http://localhost:5000/api-docs for full API documentation.

### Key Endpoints

- `POST /api/auth/login` - User authentication
- `GET /api/schedules` - Get schedules
- `POST /api/schedules` - Create schedule
- `POST /api/clock/in` - Clock in
- `POST /api/clock/out` - Clock out
- `GET /api/requests` - Get requests
- `POST /api/requests` - Submit request

## Database Schema

### Main Tables
- **users** - User accounts
- **employees** - Employee profiles
- **schedules** - Work schedules
- **shifts** - Individual shifts
- **timesheets** - Time tracking
- **clock_entries** - Clock in/out records
- **requests** - Leave/swap requests
- **departments** - Company departments
- **notifications** - User notifications

## Development

### Running Tests
```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

### Building for Production
```bash
# Backend
cd backend
npm run build

# Frontend
cd frontend
npm run build
```

## Environment Variables

### Backend (.env)
```
DATABASE_URL=postgresql://user:password@localhost:5432/agendrix
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
PORT=5000
NODE_ENV=development
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:5000/api
VITE_WS_URL=ws://localhost:5000
```

## Features Roadmap

- [x] User authentication
- [x] Employee scheduling
- [x] Time tracking
- [x] Request management
- [x] Basic reporting
- [ ] Mobile app (React Native)
- [ ] Advanced analytics
- [ ] Payroll integration
- [ ] Multi-location support
- [ ] API webhooks

## Troubleshooting

### Database Connection Issues
- Verify PostgreSQL is running
- Check DATABASE_URL in .env
- Run `npx prisma db push` to sync schema

### Port Already in Use
- Change PORT in backend/.env
- Update VITE_API_URL in frontend/.env

### Build Errors
- Clear node_modules: `rm -rf node_modules && npm install`
- Clear cache: `npm cache clean --force`

## Contributing

This is a learning/demo project. Feel free to extend and customize as needed.

## License

MIT License - Free to use and modify.

## Support

For questions or issues, please check the documentation or create an issue in the repository.

---

**Happy Scheduling! 🗓️**
