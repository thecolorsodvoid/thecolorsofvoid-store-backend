import { z } from 'zod';

const envSchema = z.object({
  TELEGRAM_BOT_TOKEN: z.string().min(1, 'Telegram bot token is required'),
  TELEGRAM_CHAT_ID: z.string().min(1, 'Telegram chat ID is required'),
  PORT: z.string().default('3000'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  STORAGE_FILE: z.string().default('data/files.json'),
});

type Env = z.infer<typeof envSchema>;

class Config {
  private static instance: Config;
  private env: Env;

  private constructor() {
    const result = envSchema.safeParse(process.env);
    
    if (!result.success) {
      console.error('❌ Invalid environment variables:', result.error.format());
      throw new Error('Invalid environment configuration');
    }
    
    this.env = result.data;
  }

  public static getInstance(): Config {
    if (!Config.instance) {
      Config.instance = new Config();
    }
    return Config.instance;
  }

  public get<K extends keyof Env>(key: K): Env[K] {
    return this.env[key];
  }

  public getAll(): Env {
    return this.env;
  }
}

export const config = Config.getInstance();
