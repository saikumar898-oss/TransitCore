import cors from 'cors';
import express, { Express, Request, Response, Router } from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env';
import { errorHandler } from './middleware/error.middleware';
import adminUserRoutes from './routes/adminUser.routes';
import authRoutes from './routes/auth.routes';
import { adminImportRoutes, fleetRoutes } from './routes/fleet.routes';
import healthRoutes from './routes/health.routes';
import { assignmentRoutes, routeRoutes, tripRoutes } from './routes/routeTrip.routes';
import { analyticsRoutes } from './routes/analytics.routes';
import { gpsRoutes } from './routes/gps.routes';

export interface AppRouterOverrides {
  authRouter?: Router;
  adminUsersRouter?: Router;
  fleetRouter?: Router;
  adminImportRouter?: Router;
  routesRouter?: Router;
  assignmentsRouter?: Router;
  tripsRouter?: Router;
  analyticsRouter?: Router;
  gpsRouter?: Router;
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
  app.use(express.json({ limit: '250kb' }));
  if (env.nodeEnv !== 'test') {
    app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));
  }

  app.use('/api/health', healthRoutes);
  app.use('/api/auth', overrides.authRouter ?? authRoutes);
  app.use('/api/admin/users', overrides.adminUsersRouter ?? adminUserRoutes);
  app.use('/api/admin/import', overrides.adminImportRouter ?? adminImportRoutes);
  app.use('/api/fleet', overrides.fleetRouter ?? fleetRoutes);
  app.use('/api/routes', overrides.routesRouter ?? routeRoutes);
  app.use('/api/assignments', overrides.assignmentsRouter ?? assignmentRoutes);
  app.use('/api/trips', overrides.tripsRouter ?? tripRoutes);
  app.use('/api/analytics', overrides.analyticsRouter ?? analyticsRoutes);
  app.use('/api/gps', overrides.gpsRouter ?? gpsRoutes);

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
