export type Role = "client" | "staff";
export type BookingStatus = "active" | "cancelled";

export type User = {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
};

export type Activity = {
  id: number;
  title: string;
  description: string | null;
  date: string;
  startTime: string;
  endTime: string;
  capacity: number;
};

export type Booking = {
  id: number;
  activityId: number;
  clientId: number;
  status: BookingStatus;
  createdBy: number;
  createdAt: string;
  cancelledBy: number | null;
  cancelledAt: string | null;
};

export type SessionUser = {
  id: number;
  name: string;
  email: string;
  role: Role;
};

export type ActionState = {
  error: string;
  success?: boolean;
  activityId?: number;
};
