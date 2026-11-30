import * as d from './data.ts';
import { ownerPool as pool } from './db.ts';

// Re-runnable: wipe the base tables, then load the fixture.
await pool.query(
  'TRUNCATE raw.damage_charges, raw.bookings, raw.equipment_types, ' +
    'raw.customers RESTART IDENTITY CASCADE');
for (const c of d.customers) {
  await pool.query(
    'INSERT INTO raw.customers VALUES ($1,$2,$3,$4,$5,$6,$7,$8)',
    [c.id, c.name, c.accountType, c.homeDepot, c.creditStatus,
      c.joinedOn, c.email, c.phone]);
}
for (const e of d.equipmentTypes) {
  await pool.query('INSERT INTO raw.equipment_types VALUES ($1,$2,$3)',
    [e.kind, e.category, e.rate]);
}
for (const b of d.bookings) {
  await pool.query(
    'INSERT INTO raw.bookings VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)',
    [b.reference, b.customerId, b.depot, b.equipment, b.quantity,
      b.startsOn, b.endsOn, b.status, b.channel, b.deposit, b.total,
      b.notes]);
}
for (const x of d.damageCharges) {
  await pool.query(
    'INSERT INTO raw.damage_charges ' +
      '(booking_reference, amount_gbp, reported_on, waived, description) ' +
      'VALUES ($1,$2,$3,$4,$5)',
    [x.bookingReference, x.amount, x.reportedOn, x.waived, x.description]);
}
for (const t of ['customers', 'equipment_types', 'bookings', 'damage_charges']) {
  const r = await pool.query(`SELECT count(*) FROM raw.${t}`);
  console.log(t.padEnd(16), r.rows[0].count);
}
await pool.end();
