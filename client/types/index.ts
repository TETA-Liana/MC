export type Role = 'MOTHER' | 'HOSPITAL' | 'ADMIN';

export interface User {
  id: string;
  email: string;
  fullName: string;
  phone?: string | null;
  role: Role;
  isActive: boolean;
  createdAt: string;
}

export interface MotherProfile {
  id: string;
  userId: string;
  user?: Pick<User, 'id' | 'fullName' | 'email' | 'phone'>;
  dateOfBirth?: string | null;
  bloodGroup?: string | null;
  address?: string | null;
  emergencyContactName?: string | null;
  emergencyContactPhone?: string | null;
  lastMenstrualDate?: string | null;
  dueDate?: string | null;
  currentWeek?: number;
  trimester?: number;
  weeksRemaining?: number;
  gravida?: number | null;
  para?: number | null;
  highRisk: boolean;
  qrCode?: string | null;
  hospitalId?: string | null;
  hospital?: Hospital | null;
}

export type HospitalStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';

export interface Hospital {
  id: string;
  name: string;
  address: string;
  city: string;
  phone?: string | null;
  description?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  status?: HospitalStatus;
  _count?: { doctors: number };
}

export interface Doctor {
  id: string;
  hospitalId: string;
  fullName: string;
  specialty?: string | null;
  phone?: string | null;
  email?: string | null;
}

export type AppointmentStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'COMPLETED' | 'CANCELLED';

export interface Appointment {
  id: string;
  motherId: string;
  hospitalId: string;
  doctorId?: string | null;
  date: string;
  reason?: string | null;
  notes?: string | null;
  status: AppointmentStatus;
  hospital?: Hospital;
  doctor?: Doctor | null;
  mother?: MotherProfile;
}

export interface MedicalRecord {
  id: string;
  motherId: string;
  hospitalId: string;
  title: string;
  description?: string | null;
  fileUrl: string;
  fileType?: string | null;
  createdAt: string;
  hospital?: { name: string };
}

export type ReminderStatus = 'PENDING' | 'SENT' | 'DISMISSED';

export interface Reminder {
  id: string;
  motherId: string;
  title: string;
  message: string;
  dueAt: string;
  status: ReminderStatus;
}

export type EmergencyStatus = 'OPEN' | 'ACKNOWLEDGED' | 'RESOLVED' | 'CANCELLED';

export interface EmergencyRequest {
  id: string;
  motherId: string;
  hospitalId?: string | null;
  message?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  status: EmergencyStatus;
  createdAt: string;
  mother?: MotherProfile;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  conversationId: string;
  content: string;
  read: boolean;
  createdAt: string;
}

export interface Conversation {
  conversationId: string;
  otherUserId: string;
  otherUser?: { id: string; fullName: string; role: Role };
  lastMessage: Message;
}

export interface Analytics {
  totalMothers: number;
  totalHospitals: number;
  approvedHospitals: number;
  pendingHospitals: number;
  totalAppointments: number;
  pendingAppointments: number;
  completedAppointments: number;
  openEmergencies: number;
  totalMessages: number;
  registrationsByMonth: Record<string, number>;
}
