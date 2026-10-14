import { Router } from 'express';
import type { Request, Response, NextFunction } from 'express';
import { prisma } from '../../shared/utils/prismaClient.js';
import { requireAuth, requireWebAdmin } from '../../middleware/jwtAuth.js';
import { leadsPublicLimiter, staffUserLimiter } from '../../middleware/rateLimit.js';
import { z } from 'zod';

// ─── Input schema ────────────────────────────────────────────────────────────

const ContactFormSchema = z.object({
  firstName: z.string().min(1, 'First name is required').max(50),
  lastName:  z.string().max(50).optional().or(z.literal('')),
  email:     z.string().email('Invalid email').optional().or(z.literal('')),
  phone:     z.string().min(10, 'Phone must be 10 digits').max(15),
  address:   z.string().min(1, 'Address is required').max(500),
  city:      z.string().min(1, 'City is required').max(100),
  state:     z.string().max(100).optional().or(z.literal('')),
  pincode:   z.string().min(4).max(10).optional().or(z.literal('')),
}).strict();

// ─── Sanitiser (no deps — inline HTML/script strip) ──────────────────────────

function stripDangerous(value: unknown): string | undefined {
  if (value === null || value === undefined) return undefined;
  let s = String(value);
  s = s.replace(/<[^>]*>/g, '');              // strip HTML tags
  s = s.replace(/javascript\s*:/gi, '');      // strip js: URIs
  s = s.replace(/data\s*:/gi, '');            // strip data: URIs
  // eslint-disable-next-line no-control-regex
  s = s.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, ''); // control chars
  s = s.replace(/\s{2,}/g, ' ').trim();
  return s || undefined;
}

function sanitiseContactForm(body: any) {
  return {
    firstName: stripDangerous(body.firstName),
    lastName:  stripDangerous(body.lastName),
    email:     stripDangerous(body.email),
    phone:     stripDangerous(body.phone),
    address:   stripDangerous(body.address),
    city:      stripDangerous(body.city),
    state:     stripDangerous(body.state),
    pincode:   stripDangerous(body.pincode),
  };
}

// ─── Handlers ────────────────────────────────────────────────────────────────

/** POST /api/contact-form — public, rate-limited */
async function submitContactFormHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const clean  = sanitiseContactForm(req.body);
    const input  = ContactFormSchema.parse(clean);

    const submission = await prisma.contactFormSubmission.create({
      data: {
        firstName: input.firstName,
        lastName:  input.lastName  || null,
        email:     input.email     || null,
        phone:     input.phone,
        address:   input.address,
        city:      input.city,
        state:     input.state     || null,
        pincode:   input.pincode   || null,
        ipAddress: req.ip ?? null,
        userAgent: req.headers['user-agent'] ?? null,
      },
    });

    res.status(201).json({ success: true, id: submission.id });
  } catch (err) {
    next(err);
  }
}

/** GET /api/contact-form — admin-only, paginated */
async function listSubmissionsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const pageNum  = Math.max(1, Number(req.query.page  ?? 1));
    const limitNum = Math.min(100, Math.max(1, Number(req.query.limit ?? 20)));
    const search   = req.query.search as string | undefined;

    const where: any = {};
    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName:  { contains: search, mode: 'insensitive' } },
        { email:     { contains: search, mode: 'insensitive' } },
        { phone:     { contains: search, mode: 'insensitive' } },
      ];
    }

    const [total, items] = await Promise.all([
      prisma.contactFormSubmission.count({ where }),
      prisma.contactFormSubmission.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip:    (pageNum - 1) * limitNum,
        take:    limitNum,
      }),
    ]);

    res.json({
      items,
      total,
      page:       pageNum,
      limit:      limitNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (err) {
    next(err);
  }
}

/** GET /api/contact-form/export — admin-only, all records for XLSX */
async function exportSubmissionsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const items = await prisma.contactFormSubmission.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json({ items, total: items.length });
  } catch (err) {
    next(err);
  }
}

// ─── Router ──────────────────────────────────────────────────────────────────

const router = Router();

// Public — submit contact form
router.post('/', leadsPublicLimiter, submitContactFormHandler);

// Admin-only — view / export
router.use(requireAuth);
router.use(staffUserLimiter);
router.get('/',       requireWebAdmin, listSubmissionsHandler);
router.get('/export', requireWebAdmin, exportSubmissionsHandler);

export default router;
