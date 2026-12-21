import { Request, Response } from 'express';
import { env } from '../config/env';

/**
 * Returns service health and runtime metadata.
 */
export const getHealth = (_req: Request, res: Response): void => {
  res.status(200).json({
    status: 'ok',
    service: 'TransitCore API',
    tagline: 'Verify. Predict. Recover.',
    environment: env.nodeEnv,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
  });
};
