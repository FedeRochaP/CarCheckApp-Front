import { ServiceType } from '@/types';

/** km intervals for typical service items */
export const SERVICE_INTERVALS_KM: Record<ServiceType, number> = {
  oil_change: 10000,
  tires: 40000,
  spark_plugs: 30000,
  air_filter: 15000,
  brake_pads: 40000,
  coolant: 40000,
  transmission: 60000,
  battery: 50000,
  general_inspection: 10000,
  other: 0,
};

/** Month intervals as a complementary time-based reminder */
export const SERVICE_INTERVALS_MONTHS: Record<ServiceType, number> = {
  oil_change: 12,
  tires: 36,
  spark_plugs: 24,
  air_filter: 18,
  brake_pads: 36,
  coolant: 24,
  transmission: 48,
  battery: 36,
  general_inspection: 12,
  other: 0,
};

export const SERVICE_LABELS: Record<ServiceType, string> = {
  oil_change: 'Cambio de aceite',
  tires: 'Neumáticos',
  spark_plugs: 'Bujías',
  air_filter: 'Filtro de aire',
  brake_pads: 'Pastillas de freno',
  coolant: 'Refrigerante',
  transmission: 'Caja/Transmisión',
  battery: 'Batería',
  general_inspection: 'Inspección general',
  other: 'Otro',
};

export const SERVICE_ICONS: Record<ServiceType, string> = {
  oil_change: 'water',
  tires: 'tire',
  spark_plugs: 'flash',
  air_filter: 'air-filter',
  brake_pads: 'car-brake-abs',
  coolant: 'thermometer',
  transmission: 'cog-transfer',
  battery: 'car-battery',
  general_inspection: 'clipboard-check',
  other: 'wrench',
};

/** Types where specifying product attributes (brand, viscosity, etc.) is meaningful */
export const TYPES_WITH_ATTRIBUTES: ServiceType[] = [
  'oil_change',
  'tires',
  'spark_plugs',
  'coolant',
  'transmission',
  'battery',
  'other',
];

export const ALL_SERVICE_TYPES: ServiceType[] = [
  'oil_change',
  'tires',
  'spark_plugs',
  'air_filter',
  'brake_pads',
  'coolant',
  'transmission',
  'battery',
  'general_inspection',
  'other',
];

export const SERVICE_NOTES_PLACEHOLDER: Record<ServiceType, string> = {
  oil_change: 'Ej: Usé sintético 5W-30, incluí filtro de aceite',
  tires: 'Ej: Roté delanteros con traseros, presión a 32 PSI',
  spark_plugs: 'Ej: Bujías NGK, el cilindro 3 tenía depósito',
  air_filter: 'Ej: Filtro de papel, estaba muy sucio',
  brake_pads: 'Ej: Pastillas delanteras cambiadas, discos en buen estado',
  coolant: 'Ej: Refrigerante G11 verde, hice flush completo',
  transmission: 'Ej: Aceite sintético 75W-90, filtro incluido',
  battery: 'Ej: 12V 60Ah, limpié corrosión en terminal positivo',
  general_inspection: 'Ej: Todo en orden salvo filtro de aire sucio',
  other: 'Ej: Descripción del trabajo realizado',
};
