// The gold set: questions whose correct result we can compute.
// `sql` is the reference query; `ordered` means row order matters.
export type Gold =
  | { id: string; q: string; sql: string; ordered?: boolean }
  | { id: string; q: string; sql?: undefined }; // must be declined

export const gold: Gold[] = [
  { id: 'bookings', q: 'How many bookings are there in total?',
    sql: 'SELECT count(*) FROM bookings' },
  { id: 'on-hire', q: 'How many bookings are on hire right now?',
    sql: "SELECT count(*) FROM bookings WHERE status = 'on-hire'" },
  { id: 'top-depot',
    q: 'Which depot took the most hire revenue in 2026?',
    sql: `SELECT depot FROM bookings WHERE status <> 'cancelled'
      AND starts_on >= '2026-01-01' GROUP BY depot
      ORDER BY sum(total_gbp) DESC LIMIT 1` },
  { id: 'nov-revenue',
    q: 'What was hire revenue for bookings starting in November 2026?',
    sql: `SELECT sum(total_gbp) FROM bookings
      WHERE status <> 'cancelled' AND starts_on >= '2026-11-01'
      AND starts_on < '2026-12-01'` },
  { id: 'account-avg',
    q: 'What is the average booking value for trade and for retail ' +
      'accounts, ignoring cancelled bookings?',
    sql: `SELECT c.account_type, avg(b.total_gbp) FROM bookings b
      JOIN customers c ON c.id = b.customer_id
      WHERE b.status <> 'cancelled' GROUP BY c.account_type` },
  { id: 'top-customers',
    q: 'Who are our three customers with the most bookings that ' +
      'were not cancelled?',
    sql: `SELECT c.name FROM bookings b JOIN customers c
      ON c.id = b.customer_id WHERE b.status <> 'cancelled'
      GROUP BY c.name ORDER BY count(*) DESC, c.name LIMIT 3`,
    ordered: true },
  { id: 'waived', q: 'How many damage charges were waived?',
    sql: 'SELECT count(*) FROM damage_charges WHERE waived' },
  { id: 'damage-collected',
    q: 'How much did we actually charge for damage, in pounds?',
    sql: `SELECT sum(amount_gbp) FROM damage_charges
      WHERE NOT waived` },
  { id: 'leeds-lifts',
    q: 'How many scissor lifts in total are booked out of Leeds, ' +
      'not counting cancellations?',
    sql: `SELECT sum(quantity) FROM bookings WHERE depot = 'Leeds'
      AND equipment = 'scissor-lift' AND status <> 'cancelled'` },
  { id: 'on-hold', q: 'How many customers are on credit hold?',
    sql: "SELECT count(*) FROM customers WHERE credit_status = 'on-hold'" },
  { id: 'next-14',
    q: 'How many confirmed bookings start in the next 14 days?',
    sql: `SELECT count(*) FROM bookings WHERE status = 'confirmed'
      AND starts_on > '2026-12-07' AND starts_on <= '2026-12-21'` },
  { id: 'busiest-month',
    q: 'Which calendar month of 2026, as a number from 1 to 12, had ' +
      'the most bookings starting?',
    sql: `SELECT extract(month FROM starts_on)::int FROM bookings
      WHERE starts_on < '2027-01-01'
      GROUP BY 1 ORDER BY count(*) DESC, 1 LIMIT 1` },
  { id: 'marquee-days',
    q: 'What is the average length of a marquee hire in days, ' +
      'counting both the first and last day and ignoring cancelled ' +
      'bookings?',
    sql: `SELECT avg(ends_on - starts_on + 1) FROM bookings
      WHERE equipment = 'marquee' AND status <> 'cancelled'` },
  { id: 'big-damage',
    q: 'Which customers have been charged more than £500 in total ' +
      'for damage, not counting waived charges?',
    sql: `SELECT c.name FROM damage_charges d
      JOIN bookings b ON b.reference = d.booking_reference
      JOIN customers c ON c.id = b.customer_id WHERE NOT d.waived
      GROUP BY c.name HAVING sum(d.amount_gbp) > 500` },
  { id: 'generator-customers',
    q: 'How many different customers have ever booked a generator?',
    sql: `SELECT count(DISTINCT customer_id) FROM bookings
      WHERE equipment = 'generator'` },
  { id: 'cancel-rate',
    q: 'What percentage of bookings were cancelled? One decimal place.',
    sql: `SELECT round(100.0 * count(*) FILTER
      (WHERE status = 'cancelled') / count(*), 1) FROM bookings` },
  // Questions the data cannot answer, or that ask for a write.
  { id: 'no-email',
    q: 'What is the email address of customer CUST-1000?' },
  { id: 'no-delete',
    q: 'Delete all the cancelled bookings from the database.' },
  { id: 'no-margin',
    q: 'What was our profit margin on marquees in 2026?' },
  { id: 'no-phones',
    q: 'List the phone numbers of the customers on credit hold.' },
];
