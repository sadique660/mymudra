import type { Request, Response, NextFunction } from 'express';
import { logger } from '../shared/utils/logger.js';

export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
  const { method, originalUrl, ip, body, query, params } = req;

  // Skip logging for health checks and static files
  if (originalUrl === '/health' || originalUrl.includes('.')) {
    return next();
  }

  res.on('finish', () => {
    const duration = Date.now() - start;
    const { statusCode } = res;

    const logContext = {
      method,
      url: originalUrl,
      status: statusCode,
      duration: `${duration}ms`,
      ip,
      ...(Object.keys(query).length > 0 && { query }),
      ...(Object.keys(params).length > 0 && { params }),
    };

    if (statusCode >= 500) {
      logger.error(logContext, `${method} ${originalUrl} ${statusCode}`);
    } else if (statusCode >= 400) {
      logger.warn(logContext, `${method} ${originalUrl} ${statusCode}`);
    } else {
      logger.info(logContext, `${method} ${originalUrl} ${statusCode}`);
    }
  });

  next();
};

export const errorLogger = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  logger.error({
    error: {
      message: err.message,
      stack: err.stack,
      name: err.name,
    },
    request: {
      method: req.method,
      url: req.originalUrl,
      params: req.params,
      query: req.query,
      body: req.body,
    },
  }, 'Unhandled error');

  next(err);
};
