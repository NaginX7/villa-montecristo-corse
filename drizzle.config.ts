import { defineConfig } from 'drizzle-kit';

// Charge .env.local (drizzle-kit ne le fait pas tout seul, contrairement à Next).
import { config } from 'dotenv';
config({ path: '.env.local' });

export default defineConfig({
  schema: './lib/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
  verbose: true,
  strict: true,
});
