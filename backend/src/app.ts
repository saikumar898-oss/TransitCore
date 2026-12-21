import cors from 'cors';
import express, { Express, Request, Response, Router } from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env';
import { errorHandler } from './middleware/error.middleware';
import adminUserRoutes from './routes/adminUser.routes';
import authRoutes from './routes/auth.routes';
import healthRoutes from './routes/health.routes';

export interface AppRouterOverrides {
  authRouter?: Router;
  adminUsersRouter?: Router;
}

export function createApp(overrides: AppRouterOverrides = {}): Express {
  const app: Express = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.corsOrigin.split(',').map((origin) => origin.trim()),
      credentials: true,
    })
  );
  app.use(express.json({ limit: '100kb' }));
  if (env.nodeEnv !== 'test') {
    app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));
  }

  app.use('/api/health', healthRoutes);
  app.use('/api/auth', overrides.authRouter ?? authRoutes);
  app.use('/api/admin/users', overrides.adminUsersRouter ?? adminUserRoutes);

  app.use((_req: Request, res: Response) => {
    res.status(404).json({
      status: 'error',
      code: 'ROUTE_NOT_FOUND',
      message: 'Route not found',
    });
  });

  app.use(errorHandler);

  return app;
}

export default createApp();
