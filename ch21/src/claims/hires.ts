// A stand-in for the bookings database, with the two facts the
// damage rules need that Chapter 7's fixture did not carry.
export type Hire = {
  reference: string;
  depot: 'Leeds' | 'York' | 'Harrogate' | 'Sheffield';
  status: 'on-hire' | 'returned' | 'cancelled';
  returnedOn: string | null;
  depositGbp: number;
  damageWaiver: boolean;
};

export const hires: Hire[] = [
  {
    reference: 'PPH-20931',
    depot: 'Leeds',
    status: 'returned',
    returnedOn: '2026-06-15',
    depositGbp: 150,
    damageWaiver: false,
  },
  {
    reference: 'PPH-20877',
    depot: 'Leeds',
    status: 'returned',
    returnedOn: '2026-11-27',
    depositGbp: 100,
    damageWaiver: true,
  },
];

export const findHire = (reference: string) =>
  hires.find((h) => h.reference === reference);
