export interface DemoAccount {
  id: string;
  name: string;
  role: string;
  email: string;
  password: string;
}

export interface Reservation {
  id: string;
  customer: string;
  vehicle: string;
  plate: string;
  location: string;
  channel: string;
  status: string;
  time: string;
  duration: string;
  ticket: number;
  payment: string;
  staff: string;
  service: string;
}

export interface Customer {
  id: string;
  name: string;
  segment: string;
  lifetimeValue: number;
  nextReservation: string;
  status: string;
  notes: string;
}

export interface ServiceItem {
  id: string;
  name: string;
  price: number;
  margin: string;
  duration: string;
}

export interface LocationItem {
  id: string;
  name: string;
  occupancy: string;
  capacity: string;
  note: string;
}

export interface TrendPoint {
  label: string;
  value: number;
}

export interface MixPoint {
  label: string;
  value: number;
  color: string;
}

export const demoAccountSeeds: DemoAccount[] = [
  {
    id: 'USR-001',
    name: 'Paula Herrera',
    role: 'Gerencia general',
    email: 'admin@lavadero.com',
    password: 'Admin123*',
  },
  {
    id: 'USR-002',
    name: 'Camilo Rojas',
    role: 'Coordinacion operativa',
    email: 'operaciones@lavadero.com',
    password: 'Turnos123*',
  },
  {
    id: 'USR-003',
    name: 'Luisa Gomez',
    role: 'Cuenta corporativa',
    email: 'comercial@lavadero.com',
    password: 'Ventas123*',
  },
];

export const reservationSeeds: Reservation[] = [
  {
    id: 'RES-2401',
    customer: 'Andrea Pardo',
    vehicle: 'Mazda CX-5',
    plate: 'KXR219',
    location: 'Chapinero',
    channel: 'App movil',
    status: 'en proceso',
    time: '08:30',
    duration: '55 min',
    ticket: 78000,
    payment: 'Pagado',
    staff: 'Equipo Norte',
    service: 'Lavado premium + motor',
  },
  {
    id: 'RES-2402',
    customer: 'Carlos Varela',
    vehicle: 'Renault Logan',
    plate: 'JTW441',
    location: 'Cedritos',
    channel: 'WhatsApp',
    status: 'confirmada',
    time: '09:10',
    duration: '40 min',
    ticket: 46000,
    payment: 'Pendiente',
    staff: 'Equipo Express',
    service: 'Lavado basico',
  },
  {
    id: 'RES-2403',
    customer: 'Marta Rueda',
    vehicle: 'Toyota Prado',
    plate: 'KLO880',
    location: 'Chapinero',
    channel: 'Recepcion',
    status: 'completada',
    time: '07:40',
    duration: '70 min',
    ticket: 124000,
    payment: 'Pagado',
    staff: 'Equipo Detail',
    service: 'Detail interior',
  },
  {
    id: 'RES-2404',
    customer: 'Logistica Delta',
    vehicle: 'Nissan Frontier',
    plate: 'FLT552',
    location: 'Zona Industrial',
    channel: 'Web admin',
    status: 'confirmada',
    time: '10:00',
    duration: '60 min',
    ticket: 98000,
    payment: 'Facturar',
    staff: 'Equipo Flotas',
    service: 'Lavado flota ejecutiva',
  },
  {
    id: 'RES-2405',
    customer: 'Sara Ospina',
    vehicle: 'Kia Picanto',
    plate: 'MFP203',
    location: 'Cedritos',
    channel: 'App movil',
    status: 'pendiente',
    time: '10:25',
    duration: '35 min',
    ticket: 38000,
    payment: 'Pendiente',
    staff: 'Por asignar',
    service: 'Lavado rapido',
  },
  {
    id: 'RES-2406',
    customer: 'Grupo Nova',
    vehicle: 'Chevrolet Tracker',
    plate: 'NVA901',
    location: 'Chapinero',
    channel: 'Asesor comercial',
    status: 'no show',
    time: '08:50',
    duration: '45 min',
    ticket: 62000,
    payment: 'Sin cobro',
    staff: 'Equipo Norte',
    service: 'Lavado premium',
  },
];

export const customerSeeds: Customer[] = [
  {
    id: 'CLI-001',
    name: 'Logistica Delta',
    segment: 'Corporativo',
    lifetimeValue: 2480000,
    nextReservation: 'Hoy 10:00',
    status: 'activa',
    notes: 'Cuenta premium con foco en facturacion semanal.',
  },
  {
    id: 'CLI-002',
    name: 'Andrea Pardo',
    segment: 'Frecuente',
    lifetimeValue: 234000,
    nextReservation: 'Hoy 08:30',
    status: 'fidelizada',
    notes: 'Alta aceptacion de servicios adicionales.',
  },
  {
    id: 'CLI-003',
    name: 'Grupo Nova',
    segment: 'Corporativo',
    lifetimeValue: 1180000,
    nextReservation: 'Hoy 08:50',
    status: 'riesgo',
    notes: 'Requiere seguimiento por no show en sede principal.',
  },
  {
    id: 'CLI-004',
    name: 'Carlos Varela',
    segment: 'Recurrente',
    lifetimeValue: 92000,
    nextReservation: 'Hoy 09:10',
    status: 'activa',
    notes: 'Buen potencial para upsell a premium.',
  },
];

export const serviceSeeds: ServiceItem[] = [
  {
    id: 'SER-001',
    name: 'Lavado premium',
    price: 68000,
    margin: '61%',
    duration: '55 min',
  },
  {
    id: 'SER-002',
    name: 'Lavado basico',
    price: 38000,
    margin: '47%',
    duration: '35 min',
  },
  {
    id: 'SER-003',
    name: 'Detail interior',
    price: 124000,
    margin: '66%',
    duration: '70 min',
  },
  {
    id: 'SER-004',
    name: 'Lavado flota ejecutiva',
    price: 98000,
    margin: '58%',
    duration: '60 min',
  },
];

export const locationSeeds: LocationItem[] = [
  {
    id: 'SED-001',
    name: 'Chapinero',
    occupancy: '86%',
    capacity: '4 de 5 bahias',
    note: 'Mayor demanda del dia.',
  },
  {
    id: 'SED-002',
    name: 'Cedritos',
    occupancy: '64%',
    capacity: '3 de 4 bahias',
    note: 'Captar walk-ins de media manana.',
  },
  {
    id: 'SED-003',
    name: 'Zona Industrial',
    occupancy: '72%',
    capacity: '2 de 3 bahias',
    note: 'Prioridad en bloque corporativo.',
  },
];

export const financeAlerts = [
  'Tres reservas requieren cierre manual en caja.',
  'Una cuenta corporativa debe salir con factura hoy.',
  'Validar recaudo de Cedritos antes del cierre de turno.',
];

export const dashboardTrendSeeds: TrendPoint[] = [
  { label: '07:00', value: 32000 },
  { label: '08:00', value: 78000 },
  { label: '09:00', value: 124000 },
  { label: '10:00', value: 182000 },
  { label: '11:00', value: 246000 },
  { label: '12:00', value: 318000 },
  { label: '13:00', value: 384000 },
];

export const weeklyCashTrendSeeds: TrendPoint[] = [
  { label: 'Lun', value: 285000 },
  { label: 'Mar', value: 312000 },
  { label: 'Mie', value: 298000 },
  { label: 'Jue', value: 356000 },
  { label: 'Vie', value: 402000 },
  { label: 'Sab', value: 448000 },
  { label: 'Hoy', value: 384000 },
];

export const channelMixSeeds: MixPoint[] = [
  { label: 'App movil', value: 2, color: '#c65a2f' },
  { label: 'WhatsApp', value: 1, color: '#d69732' },
  { label: 'Recepcion', value: 1, color: '#2f7065' },
  { label: 'Web admin', value: 1, color: '#17313b' },
  { label: 'Asesor comercial', value: 1, color: '#b94b4b' },
];

export const statusMixSeeds: MixPoint[] = [
  { label: 'Confirmadas', value: 2, color: '#d69732' },
  { label: 'En proceso', value: 1, color: '#2f7065' },
  { label: 'Completadas', value: 1, color: '#1f8f72' },
  { label: 'Pendientes', value: 1, color: '#c65a2f' },
  { label: 'No show', value: 1, color: '#b94b4b' },
];

export const paymentMixSeeds: MixPoint[] = [
  { label: 'Pagado', value: 2, color: '#2f7065' },
  { label: 'Pendiente', value: 2, color: '#c65a2f' },
  { label: 'Facturar', value: 1, color: '#d69732' },
  { label: 'Sin cobro', value: 1, color: '#b94b4b' },
];
