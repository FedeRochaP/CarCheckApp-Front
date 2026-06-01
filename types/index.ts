export type ServiceType =
  | 'oil_change'
  | 'tires'
  | 'spark_plugs'
  | 'air_filter'
  | 'brake_pads'
  | 'coolant'
  | 'transmission'
  | 'battery'
  | 'general_inspection'
  | 'other';

export interface ProductAttribute {
  label: string;
  value: string;
}

export interface ServiceRecord {
  id: string;
  carId: string;
  type: ServiceType;
  date: string; // ISO string
  mileage: number; // km at service time
  notes?: string;
  cost?: number;
  nextServiceMileage?: number; // km threshold for next service
  nextServiceDate?: string;    // date threshold for next service
  productAttributes?: ProductAttribute[];
}

export interface MileageEntry {
  id: string;
  carId: string;
  date: string; // ISO string
  mileage: number;
}

export interface Car {
  id: string;
  name: string;          // e.g. "Mi auto"
  brand: string;         // e.g. "Toyota"
  model: string;         // e.g. "Corolla"
  year: number;
  plate?: string;
  color?: string;
  currentMileage: number;
  imageUri?: string;
}

export interface NotificationSettings {
  enabled: boolean;
  intervalDays: number; // how often to remind to log mileage
}

export type InsuranceFrequency = 'monthly' | 'annual';

export interface InsuranceRecord {
  id: string;
  carId: string;
  startDate: string; // ISO
  frequency: InsuranceFrequency;
  provider?: string;
  notes?: string;
}

export type RtoResult = 'approved' | 'conditional';

export type RtoValidYears = 1 | 2 | 5;

export interface RtoRecord {
  id: string;
  carId: string;
  date: string; // ISO - date inspection was performed
  result: RtoResult;
  validYears: RtoValidYears;
  repairDeadline?: string; // ISO - 60 days deadline if conditional
  notes?: string;
}

export type DrivetrainType = 'belt' | 'chain';

export interface BeltRecord {
  id: string;
  carId: string;
  date: string; // ISO
  mileage: number;
  drivetrainType: DrivetrainType;
  // Belt-specific (only when drivetrainType === 'belt')
  timingBeltReplaced?: boolean;
  accessoryBeltReplaced?: boolean;
  nextKmTiming?: number;
  nextKmAccessory?: number;
  nextDateTiming?: string; // ISO
  nextDateAccessory?: string; // ISO
  // Common
  cost?: number;
  notes?: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
}

export interface AuthResponse {
  token: string;
  id: string;
  email: string;
  name: string;
}
