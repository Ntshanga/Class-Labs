export enum Role {
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  EMPLOYEE = 'EMPLOYEE',
}

export enum RequestType {
  TIME_OFF = 'TIME_OFF',
  SHIFT_SWAP = 'SHIFT_SWAP',
  AVAILABILITY = 'AVAILABILITY',
}

export enum RequestStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  DENIED = 'DENIED',
}

export enum ShiftStatus {
  SCHEDULED = 'SCHEDULED',
  CONFIRMED = 'CONFIRMED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export interface User {
  id: string;
  email: string;
  role: Role;
  employee?: Employee;
}

export interface Employee {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  phone?: string;
  position: string;
  hourlyRate?: number;
  hireDate: string;
  status: string;
  departmentId?: string;
  department?: Department;
  timeOffBalances?: TimeOffBalance[];
  availabilities?: Availability[];
}

export interface Department {
  id: string;
  name: string;
  description?: string;
  color?: string;
}

export interface Schedule {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  published: boolean;
  publishedAt?: string;
  notes?: string;
  departmentId?: string;
  department?: Department;
  shifts?: Shift[];
}

export interface Shift {
  id: string;
  scheduleId: string;
  employeeId?: string;
  date: string;
  startTime: string;
  endTime: string;
  breakMinutes: number;
  position: string;
  notes?: string;
  status: ShiftStatus;
  isOpen: boolean;
  employee?: Employee;
  schedule?: Schedule;
}

export interface ClockEntry {
  id: string;
  employeeId: string;
  clockIn: string;
  clockOut?: string;
  breakMinutes?: number;
  notes?: string;
  location?: string;
  approved: boolean;
  approvedBy?: string;
  employee?: Employee;
}

export interface Request {
  id: string;
  employeeId: string;
  type: RequestType;
  status: RequestStatus;
  startDate: string;
  endDate?: string;
  reason?: string;
  notes?: string;
  targetShiftId?: string;
  targetEmployeeId?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  reviewNotes?: string;
  employee?: Employee;
  createdAt: string;
}

export interface Availability {
  id: string;
  employeeId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
}

export interface TimeOffBalance {
  id: string;
  employeeId: string;
  type: string;
  balance: number;
  used: number;
  accrualRate?: number;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  data?: any;
  createdAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData extends LoginCredentials {
  firstName: string;
  lastName: string;
  position: string;
  departmentId?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}
