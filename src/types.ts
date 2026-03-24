export type UserRole = 'Admin' | 'Doctor' | 'Nurse' | 'Receptionist';
export type WardType = 'ICU' | 'General' | 'Emergency';
export type BedStatus = 'Available' | 'Occupied';
export type Gender = 'Male' | 'Female' | 'Other';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Bed {
  id: string;
  ward_type: WardType;
  status: BedStatus;
  patient_id?: string;
}

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: Gender;
  disease: string;
  bed_id?: string;
  admitted_at: string;
  discharged_at?: string;
}
