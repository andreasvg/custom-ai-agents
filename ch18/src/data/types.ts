export const depots = [
  'Leeds',
  'York',
  'Harrogate',
  'Sheffield',
] as const;
export type Depot = (typeof depots)[number];

export const equipmentTypes = [
  'scissor-lift',
  'scaffold-tower',
  'marquee',
  'generator',
  'hoist',
] as const;
export type Equipment = (typeof equipmentTypes)[number];

/** The customer on whose behalf the desk is acting. */
export type Session = { customerId: string };

export type Customer = {
  id: string;
  name: string;
  email: string;
  accountType: 'trade' | 'retail';
  creditStatus: 'good' | 'on-hold';
  homeDepot: Depot;
};

export type Booking = {
  reference: string; // PPH-#####
  customerId: string;
  depot: Depot;
  equipment: Equipment;
  quantity: number;
  from: string; // ISO date, inclusive
  to: string; // ISO date, inclusive
  status: 'confirmed' | 'on-hire' | 'returned' | 'cancelled';
  depositGbp: number;
  notes: string; // free text, written by people and web forms
};

export type StockLine = {
  depot: Depot;
  equipment: Equipment;
  units: number;
};

export type Hold = {
  holdId: string;
  customerId: string;
  depot: Depot;
  equipment: Equipment;
  quantity: number;
  from: string;
  to: string;
  expiresAt: string; // ISO timestamp
};
