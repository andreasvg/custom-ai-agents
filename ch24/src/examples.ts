// Worked examples teach conventions the schema cannot: which statuses
// count as revenue, and how to write a date window with no clock.
export const examples = [
  `Q: How many scaffold towers were on hire in York in March 2026?
SQL: SELECT coalesce(sum(quantity), 0) AS towers FROM bookings
WHERE depot = 'York' AND equipment = 'scaffold-tower'
AND status <> 'cancelled'
AND starts_on <= '2026-03-31' AND ends_on >= '2026-03-01'`,
  `Q: Hire revenue by channel in the first quarter of 2026?
SQL: SELECT channel, sum(total_gbp) AS revenue FROM bookings
WHERE status <> 'cancelled'
AND starts_on >= '2026-01-01' AND starts_on < '2026-04-01'
GROUP BY channel ORDER BY revenue DESC`,
  `Q: Which customers have a booking starting in the next 7 days?
SQL: SELECT DISTINCT c.name FROM bookings b JOIN customers c
ON c.id = b.customer_id WHERE b.status = 'confirmed'
AND b.starts_on BETWEEN '2026-12-07' AND '2026-12-14'`,
];
