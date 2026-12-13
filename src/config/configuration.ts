export const configuration = () => ({
  port: parseInt(process.env.PORT ?? '3000', 10),
  corsOrigin: process.env.CORS_ORIGIN?.split(',') ?? [],
  database: {
    url: process.env.DATABASE_URL!,
  },
  storage: {
    endpoint: process.env.STORAGE_ENDPOINT!,
    accessKeyId: process.env.STORAGE_ACCESS_KEY_ID!,
    secretAccessKey: process.env.STORAGE_SECRET_ACCESS_KEY!,
    bucket: process.env.STORAGE_BUCKET ?? 'vanta-video',
    region: process.env.STORAGE_REGION ?? 'us-east-1',
    forcePathStyle: process.env.STORAGE_FORCE_PATH_STYLE === 'true',
  },
  redis: {
    host: process.env.REDIS_HOST ?? 'localhost',
    port: parseInt(process.env.REDIS_PORT ?? '6379', 10),
    password: process.env.REDIS_PASSWORD,
  },
  anthropic: {
    apiKey: process.env.ANTHROPIC_API_KEY!,
  },
  elevenLabs: {
    apiKey: process.env.ELEVENLABS_API_KEY!,
  },
  fal: {
    apiKey: process.env.FAL_API_KEY!,
  },
  kling: {
    apiKey: process.env.KLING_API_KEY!,
  },
});

export type AppConfig = ReturnType<typeof configuration>;
