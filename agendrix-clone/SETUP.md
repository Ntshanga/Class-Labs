# Agendrix Clone - Quick Setup Guide

Follow these steps to get your Agendrix Clone up and running on your laptop.

## Prerequisites

Before you begin, make sure you have the following installed:

1. **Node.js** (v18 or higher)
   - Download from: https://nodejs.org/
   - Verify installation: `node --version` and `npm --version`

2. **PostgreSQL** (v14 or higher)
   - Download from: https://www.postgresql.org/download/
   - Verify installation: `psql --version`

3. **Git** (optional, for version control)
   - Download from: https://git-scm.com/

## Installation Steps

### 1. Extract the Project

Extract the `agendrix-clone` folder to your desired location on your laptop.

### 2. Setup PostgreSQL Database

Open PostgreSQL and create a new database:

```sql
CREATE DATABASE agendrix_clone;
```

Or using command line:
```bash
createdb agendrix_clone
```

### 3. Configure Backend

Navigate to the backend directory:
```bash
cd agendrix-clone/backend
```

Create a `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

Edit the `.env` file with your database credentials:
```
DATABASE_URL="postgresql://YOUR_USERNAME:YOUR_PASSWORD@localhost:5432/agendrix_clone"
JWT_SECRET="your-super-secret-jwt-key-change-this"
JWT_EXPIRES_IN="7d"
PORT=5000
NODE_ENV="development"
CORS_ORIGIN="http://localhost:3000"
```

Install backend dependencies:
```bash
npm install
```

Setup the database:
```bash
npx prisma migrate dev
npx prisma generate
```

Seed the database with sample data:
```bash
npm run seed
```

### 4. Configure Frontend

Open a new terminal window and navigate to the frontend directory:
```bash
cd agendrix-clone/frontend
```

Create a `.env` file:
```bash
cp .env.example .env
```

The default values should work:
```
VITE_API_URL=http://localhost:5000/api
VITE_WS_URL=ws://localhost:5000
```

Install frontend dependencies:
```bash
npm install
```

## Running the Application

You need two terminal windows open:

### Terminal 1 - Backend Server

```bash
cd agendrix-clone/backend
npm run dev
```

You should see:
```
🚀 Server running on port 5000
📡 Environment: development
```

### Terminal 2 - Frontend Development Server

```bash
cd agendrix-clone/frontend
npm run dev
```

You should see:
```
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:3000/
```

## Access the Application

1. Open your browser and go to: **http://localhost:3000**

2. Login with one of the demo accounts:

   **Admin Account:**
   - Email: `admin@company.com`
   - Password: `admin123`

   **Manager Account:**
   - Email: `manager@company.com`
   - Password: `manager123`

   **Employee Account:**
   - Email: `john.doe@company.com`
   - Password: `employee123`

## Troubleshooting

### Database Connection Error

If you see "Can't reach database server":
1. Make sure PostgreSQL is running
2. Verify your DATABASE_URL in `backend/.env`
3. Check username, password, and database name

### Port Already in Use

If port 5000 or 3000 is already in use:
1. Change PORT in `backend/.env`
2. Update VITE_API_URL in `frontend/.env` to match

### Dependencies Installation Failed

Try clearing npm cache:
```bash
npm cache clean --force
rm -rf node_modules
npm install
```

### Prisma Errors

Reset the database:
```bash
cd backend
npx prisma migrate reset
npx prisma generate
npm run seed
```

## Stopping the Application

Press `Ctrl + C` in both terminal windows to stop the servers.

## Additional Commands

### View Database in Prisma Studio
```bash
cd backend
npx prisma studio
```
Opens a web interface at http://localhost:5555

### Build for Production

Backend:
```bash
cd backend
npm run build
npm start
```

Frontend:
```bash
cd frontend
npm run build
npm run preview
```

## Next Steps

Once everything is running:

1. Explore the Dashboard
2. View schedules and upcoming shifts
3. Clock in/out to track time
4. Submit time-off requests
5. Manage employees (Admin/Manager only)
6. View reports (Admin/Manager only)

## Support

For issues or questions, refer to the main README.md file or check the code comments for detailed information.

---

**Enjoy your Agendrix Clone! 🗓️**
