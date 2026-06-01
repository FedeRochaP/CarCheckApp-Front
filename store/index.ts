import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { BeltRecord, Car, InsuranceRecord, MileageEntry, NotificationSettings, RtoRecord, ServiceRecord } from '@/types';

interface StoreState {
  cars: Car[];
  serviceRecords: ServiceRecord[];
  mileageEntries: MileageEntry[];
  insuranceRecords: InsuranceRecord[];
  rtoRecords: RtoRecord[];
  beltRecords: BeltRecord[];
  notificationSettings: NotificationSettings;

  // Cars
  addCar: (car: Car) => void;
  updateCar: (id: string, updates: Partial<Car>) => void;
  deleteCar: (id: string) => void;

  // Mileage
  addMileageEntry: (entry: MileageEntry) => void;
  updateMileageEntry: (id: string, mileage: number) => void;
  deleteMileageEntry: (id: string) => void;
  updateCurrentMileage: (carId: string, mileage: number) => void;

  // Service records
  addServiceRecord: (record: ServiceRecord) => void;
  updateServiceRecord: (id: string, updates: Partial<ServiceRecord>) => void;
  deleteServiceRecord: (id: string) => void;

  // Insurance
  addInsuranceRecord: (record: InsuranceRecord) => void;
  deleteInsuranceRecord: (id: string) => void;

  // RTO
  addRtoRecord: (record: RtoRecord) => void;
  deleteRtoRecord: (id: string) => void;

  // Belt / Chain
  addBeltRecord: (record: BeltRecord) => void;
  deleteBeltRecord: (id: string) => void;

  // Notifications
  updateNotificationSettings: (settings: Partial<NotificationSettings>) => void;
}

export const useStore = create<StoreState>()(
  persist(
    (set) => ({
      cars: [],
      serviceRecords: [],
      mileageEntries: [],
      insuranceRecords: [],
      rtoRecords: [],
      beltRecords: [],
      notificationSettings: {
        enabled: false,
        intervalDays: 7,
      },

      addCar: (car) =>
        set((state) => ({ cars: [...state.cars, car] })),

      updateCar: (id, updates) =>
        set((state) => ({
          cars: state.cars.map((c) => (c.id === id ? { ...c, ...updates } : c)),
        })),

      deleteCar: (id) =>
        set((state) => ({
          cars: state.cars.filter((c) => c.id !== id),
          serviceRecords: state.serviceRecords.filter((r) => r.carId !== id),
          mileageEntries: state.mileageEntries.filter((e) => e.carId !== id),
          insuranceRecords: state.insuranceRecords.filter((r) => r.carId !== id),
          rtoRecords: state.rtoRecords.filter((r) => r.carId !== id),
          beltRecords: state.beltRecords.filter((r) => r.carId !== id),
        })),

      addMileageEntry: (entry) =>
        set((state) => ({
          mileageEntries: [entry, ...state.mileageEntries],
        })),

      updateMileageEntry: (id, mileage) =>
        set((state) => ({
          mileageEntries: state.mileageEntries.map((e) =>
            e.id === id ? { ...e, mileage } : e,
          ),
        })),

      deleteMileageEntry: (id) =>
        set((state) => ({
          mileageEntries: state.mileageEntries.filter((e) => e.id !== id),
        })),

      updateCurrentMileage: (carId, mileage) =>
        set((state) => ({
          cars: state.cars.map((c) =>
            c.id === carId ? { ...c, currentMileage: mileage } : c,
          ),
        })),

      addServiceRecord: (record) =>
        set((state) => ({
          serviceRecords: [record, ...state.serviceRecords],
        })),

      updateServiceRecord: (id, updates) =>
        set((state) => ({
          serviceRecords: state.serviceRecords.map((r) =>
            r.id === id ? { ...r, ...updates } : r,
          ),
        })),

      deleteServiceRecord: (id) =>
        set((state) => ({
          serviceRecords: state.serviceRecords.filter((r) => r.id !== id),
        })),

      updateNotificationSettings: (settings) =>
        set((state) => ({
          notificationSettings: { ...state.notificationSettings, ...settings },
        })),

      addInsuranceRecord: (record) =>
        set((state) => ({
          insuranceRecords: [record, ...state.insuranceRecords],
        })),

      deleteInsuranceRecord: (id) =>
        set((state) => ({
          insuranceRecords: state.insuranceRecords.filter((r) => r.id !== id),
        })),

      addRtoRecord: (record) =>
        set((state) => ({
          rtoRecords: [record, ...state.rtoRecords],
        })),

      deleteRtoRecord: (id) =>
        set((state) => ({
          rtoRecords: state.rtoRecords.filter((r) => r.id !== id),
        })),

      addBeltRecord: (record) =>
        set((state) => ({
          beltRecords: [record, ...state.beltRecords],
        })),

      deleteBeltRecord: (id) =>
        set((state) => ({
          beltRecords: state.beltRecords.filter((r) => r.id !== id),
        })),
    }),
    {
      name: 'service-control-storage',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
