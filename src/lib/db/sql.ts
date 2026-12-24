import { sql, type SQL } from 'drizzle-orm';

/**
 * A Date as a timestamp parameter inside a raw `sql` template. A bare `Date` there works on PGlite (tests) but fails on the postgres-js driver
 * production uses ("The "string" argument must be of type string…"), because a raw template has no column to say how to serialise it.
 * Comparisons written with the column helpers (`lt(orders.createdAt, date)`) are fine; only `sql\`…${date}…\`` needs this.
 * Columns are `timestamp without time zone` holding UTC, like drizzle writes them.
 */
export const ts = (d: Date): SQL => sql`${d.toISOString()}::timestamp`;
