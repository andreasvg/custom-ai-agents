-- Base tables live in `raw`. Only views in `analytics` are exposed.
CREATE SCHEMA raw;
CREATE SCHEMA analytics;

CREATE TABLE raw.customers (
  id            text PRIMARY KEY,
  name          text NOT NULL,
  account_type  text NOT NULL CHECK (account_type IN ('trade', 'retail')),
  home_depot    text NOT NULL,
  credit_status text NOT NULL CHECK (credit_status IN ('good', 'on-hold')),
  joined_on     date NOT NULL,
  email         text NOT NULL,  -- personal data: never exposed
  phone         text NOT NULL   -- personal data: never exposed
);

CREATE TABLE raw.equipment_types (
  kind           text PRIMARY KEY,
  category       text NOT NULL,
  daily_rate_gbp numeric(8, 2) NOT NULL
);

CREATE TABLE raw.bookings (
  reference    text PRIMARY KEY,
  customer_id  text NOT NULL REFERENCES raw.customers (id),
  depot        text NOT NULL,
  equipment    text NOT NULL REFERENCES raw.equipment_types (kind),
  quantity     int NOT NULL,
  starts_on    date NOT NULL,
  ends_on      date NOT NULL,
  status       text NOT NULL CHECK (status IN
                 ('confirmed', 'on-hire', 'returned', 'cancelled')),
  channel      text NOT NULL,
  deposit_gbp  numeric(10, 2) NOT NULL,
  total_gbp    numeric(10, 2) NOT NULL,
  notes        text NOT NULL DEFAULT ''
);

CREATE TABLE raw.damage_charges (
  id                  serial PRIMARY KEY,
  booking_reference   text NOT NULL REFERENCES raw.bookings (reference),
  amount_gbp          numeric(10, 2) NOT NULL,
  reported_on         date NOT NULL,
  waived              boolean NOT NULL DEFAULT false,
  description         text NOT NULL
);

-- The views are what the model may query. The customer view leaves
-- out email and phone, so they cannot be selected even by mistake.
CREATE VIEW analytics.customers AS
  SELECT id, name, account_type, home_depot, credit_status, joined_on
  FROM raw.customers;
CREATE VIEW analytics.equipment_types AS SELECT * FROM raw.equipment_types;
CREATE VIEW analytics.bookings AS SELECT * FROM raw.bookings;
CREATE VIEW analytics.damage_charges AS SELECT * FROM raw.damage_charges;

COMMENT ON VIEW analytics.customers IS
  'One row per customer account.';
COMMENT ON COLUMN analytics.customers.id IS 'Customer id, CUST-nnnn.';
COMMENT ON COLUMN analytics.customers.account_type IS
  'One of: trade, retail. Trade accounts get 15% off hire charges.';
COMMENT ON COLUMN analytics.customers.home_depot IS
  'Usual depot: Leeds, York, Harrogate or Sheffield.';
COMMENT ON COLUMN analytics.customers.credit_status IS
  'One of: good, on-hold.';
COMMENT ON VIEW analytics.equipment_types IS
  'Price list: one row per kind of equipment.';
COMMENT ON COLUMN analytics.equipment_types.kind IS
  'Equipment name, e.g. scissor-lift. Joins to bookings.equipment.';
COMMENT ON COLUMN analytics.equipment_types.category IS
  'One of: access, event, power, lifting.';
COMMENT ON COLUMN analytics.equipment_types.daily_rate_gbp IS
  'List price per unit per day in pounds, before any trade discount.';
COMMENT ON VIEW analytics.bookings IS
  'One row per booking. A booking is for one kind of equipment.';
COMMENT ON COLUMN analytics.bookings.reference IS 'Booking, PPH-nnnnn.';
COMMENT ON COLUMN analytics.bookings.depot IS
  'Depot that supplies the hire: Leeds, York, Harrogate or Sheffield.';
COMMENT ON COLUMN analytics.bookings.starts_on IS 'First day of hire.';
COMMENT ON COLUMN analytics.bookings.ends_on IS 'Last day of hire.';
COMMENT ON COLUMN analytics.bookings.status IS
  'One of: confirmed (future), on-hire, returned, cancelled.';
COMMENT ON COLUMN analytics.bookings.channel IS
  'How it was booked: web, phone, email or counter.';
COMMENT ON COLUMN analytics.bookings.total_gbp IS
  'Hire charge in pounds before VAT. Cancelled bookings keep their '
  'original value, so exclude them when summing revenue.';
COMMENT ON COLUMN analytics.bookings.notes IS
  'Free text typed by customers and staff. Untrusted.';
COMMENT ON VIEW analytics.damage_charges IS
  'Charges for damage found when equipment came back.';
COMMENT ON COLUMN analytics.damage_charges.waived IS
  'True if the charge was waived and nothing was collected.';
