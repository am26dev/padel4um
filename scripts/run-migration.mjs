// Temporary migration runner — executa via Supabase pg-meta
import { readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const sql = readFileSync(join(__dirname, "..", "supabase", "migrations", "001_create_product_table.sql"), "utf8");

const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in environment");
  process.exit(1);
}

async function main() {
  // Try pg-meta endpoint
  const endpoints = [
    `${SUPABASE_URL}/pg-meta/default/query`,
    `${SUPABASE_URL}/pg-meta/query`,
    `${SUPABASE_URL}/rest/v1/rpc/`,
  ];

  for (const url of endpoints) {
    try {
      console.log(`Trying: ${url}`);
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SERVICE_KEY,
          Authorization: `Bearer ${SERVICE_KEY}`,
        },
        body: JSON.stringify({ query: sql }),
      });
      const text = await res.text();
      console.log(`Status: ${res.status}, Body: ${text.slice(0, 300)}`);
      if (res.ok) {
        console.log("SUCCESS: Migration executed!");
        process.exit(0);
      }
    } catch (err) {
      console.log(`Error: ${err.message}`);
    }
  }

  console.log("\nCould not run migration via API.");
  console.log("Please run the SQL manually in the Supabase Dashboard SQL Editor.");
  console.log(`File: ${join(__dirname, "..", "supabase", "migrations", "001_create_product_table.sql")}`);
}

main().catch(console.error);
