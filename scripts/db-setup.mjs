// Creates the tables in the database that DATABASE_URL points at:  npm run db:setup
import { readFileSync } from "node:fs";
import pg from "pg";

if (!process.env.DATABASE_URL) {
  console.error("Set DATABASE_URL first, for example postgresql://postgres:secret@localhost:5432/didixczar");
  process.exit(1);
}
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
await client.query(readFileSync(new URL("../sql/schema.sql", import.meta.url), "utf8"));
await client.end();
console.log("The tables are ready.");
