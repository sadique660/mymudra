import rateLimit, { ipKeyGenerator } from 'express-rate-limit';

export const authLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // Limit each IP to 10 requests per windowMs
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  message: {
    error: 'Too many requests from this IP, please try again later.',
  },
});

export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 3000, // Limit each IP to 3000 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many requests, please try again later.',
  },
});

export const staffUserLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 300, // Limit each user to 300 requests per minute
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: any) => {
    return req.user?.id || ipKeyGenerator(req);
  },
  message: {
    error: 'Too many requests, please try again later.',
  },
});

// Stricter limiter for public lead creation endpoint (/api/leads)
export const leadsPublicLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 100, // Limit each IP to 100 lead creation requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many lead submissions from this IP, please try again later.',
  },
});
