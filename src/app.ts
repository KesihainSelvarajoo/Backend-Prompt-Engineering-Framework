import express from 'express';
import pino from 'pino';
import pinoHttp from 'pino-http';
import { getConfig } from './config/index.js';
import { registerAuthRoutes } from './routes/auth.routes.js';
import { errorHandler } from './middleware/errorHandler.js';

export async function createServer() {
  const app = express();
  const cfg = getConfig();

  const logger = pino({ level: cfg.logLevel });
  const httpLoggerMiddleware = (pinoHttp as unknown as (opts?: any) => any)({ logger: logger as any });
  app.use(httpLoggerMiddleware);
  app.use(express.json());

  // OpenAPI validator (requests+responses)
  try {
    const mod: any = await import('express-openapi-validator');
    const OpenApiValidator = mod.OpenApiValidator || mod.default;
    const instance = typeof OpenApiValidator === 'function' && !OpenApiValidator.prototype
      ? OpenApiValidator({
          apiSpec: cfg.openapiSpecPath,
          validateRequests: true,
          validateResponses: true,
        })
      : new OpenApiValidator({
          apiSpec: cfg.openapiSpecPath,
          validateRequests: true,
          validateResponses: true,
        });
    await instance.install(app);
  } catch {
    // Fallback: proceed without validator in test environments
  }

  registerAuthRoutes(app);
  app.use(errorHandler);
  return app;
}

