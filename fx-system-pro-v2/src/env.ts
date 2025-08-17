import 'dotenv/config';

const REQUIRED = [
  'PORT',
  'WEBHOOK_SECRET',
  'OPENAI_API_KEY',
  'SUPABASE_URL',
  'SUPABASE_SERVICE_ROLE'
] as const;

export interface Env {
  PORT: number;
  WEBHOOK_SECRET: string;
  OPENAI_API_KEY: string;
  SUPABASE_URL: string;
  SUPABASE_SERVICE_ROLE: string;
}

function loadEnv(): Env {
  for (const key of REQUIRED) {
    if (!process.env[key]) {
      throw new Error(`Missing env var ${key}`);
    }
  }
  return {
    PORT: Number(process.env.PORT),
    WEBHOOK_SECRET: process.env.WEBHOOK_SECRET!,
    OPENAI_API_KEY: process.env.OPENAI_API_KEY!,
    SUPABASE_URL: process.env.SUPABASE_URL!,
    SUPABASE_SERVICE_ROLE: process.env.SUPABASE_SERVICE_ROLE!
  };
}

export const ENV = loadEnv();
