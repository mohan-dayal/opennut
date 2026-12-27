-- Private PostgreSQL database. Run once with a migration role.
CREATE TABLE IF NOT EXISTS members (
 id text PRIMARY KEY, email text UNIQUE NOT NULL,
 joined timestamptz NOT NULL DEFAULT now(), consent text NOT NULL,
 parent text REFERENCES members(id) ON DELETE SET NULL,
 depth int NOT NULL, invitations boolean NOT NULL,
 receipt text UNIQUE NOT NULL
);
CREATE INDEX IF NOT EXISTS branch ON members(parent);
CREATE INDEX IF NOT EXISTS expiry ON members(joined);
CREATE TABLE IF NOT EXISTS challenges (
 address text PRIMARY KEY, digest text NOT NULL, expires timestamptz NOT NULL, attempts int NOT NULL
);
CREATE TABLE IF NOT EXISTS quotas (bucket text PRIMARY KEY, hits int NOT NULL, expires timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS metrics (
 day text NOT NULL, shard int NOT NULL, dimension text NOT NULL, label text NOT NULL, n bigint NOT NULL,
 PRIMARY KEY(day,shard,dimension,label)
);
-- Run daily and alert if the scheduler fails.
CREATE OR REPLACE FUNCTION prune_opennut() RETURNS void LANGUAGE sql AS $$
 DELETE FROM challenges WHERE expires<=now();
 DELETE FROM quotas WHERE expires<=now();
 DELETE FROM members WHERE joined<=now()-interval '365 days';
 DELETE FROM metrics WHERE day<to_char((now() at time zone 'UTC')-interval '30 days','YYYY-MM-DD')
 OR (dimension='pulses' AND label < floor(extract(epoch from now())/15-5)::bigint::text)
 OR (dimension='active' AND label::text < floor(extract(epoch from now())/60-5)::bigint::text);
$$;
