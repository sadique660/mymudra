// src/modules/client-logins/mobile/clientLoginsMobile.controller.ts
import type { Request, Response, NextFunction } from 'express';
import { 
  getConvertedLeadsForMobile, 
  getClientLoginStats,
  getClientLoginsForMobile,
  updateClientLoginForMobile 
} from './clientLoginsMobile.service.js';
import { z } from 'zod';

/**
 * Mobile controller for client login operations
 * Optimized for mobile app with pagination and search
 */

// Validation schema for query parameters
const PaginationQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  pageSize: z.coerce.number().int().positive().max(100).optional().default(20),
  search: z.string().optional().default(''),
});

// Validation schema for updating client login (limited fields)
const UpdateClientLoginMobileSchema = z.object({
  roi: z.number().nullable().optional(),
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED', 'DISBURSED']).optional(),
  rejectRemark: z.string().nullable().optional(),
});

/**
 * Get converted leads with pagination and search (SUPERVISOR only)
 * GET /mobile/client-logins/converted-leads
 * Query params: page, pageSize, search
 */
export async function getConvertedLeadsForMobileHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const userRole = req.user?.role;

    // Only supervisors can access client login management
    if (userRole !== 'SUPERVISOR') {
      return res.status(403).json({ error: 'Access denied. Supervisors only.' });
    }

    // Validate and parse query parameters
    const query = PaginationQuerySchema.parse(req.query);

    const data = await getConvertedLeadsForMobile({
      page: query.page,
      pageSize: query.pageSize,
      search: query.search,
    });

    res.json(data);
  } catch (error) {
    console.error('Failed to fetch converted leads for mobile:', error);
    next(error);
  }
}

/**
 * Get client login statistics (SUPERVISOR only)
 * GET /mobile/client-logins/stats
 */
export async function getClientLoginStatsHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const userRole = req.user?.role;

    // Only supervisors can access client login management
    if (userRole !== 'SUPERVISOR') {
      return res.status(403).json({ error: 'Access denied. Supervisors only.' });
    }

    const stats = await getClientLoginStats();
    res.json(stats);
  } catch (error) {
    console.error('Failed to fetch client login stats:', error);
    next(error);
  }
}

/**
 * Get client logins with pagination and search (SUPERVISOR only)
 * GET /mobile/client-logins
 * Query params: page, pageSize, search
 */
export async function getClientLoginsForMobileHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const userRole = req.user?.role;

    // Only supervisors can access client login management
    if (userRole !== 'SUPERVISOR') {
      return res.status(403).json({ error: 'Access denied. Supervisors only.' });
    }

    // Validate and parse query parameters
    const query = PaginationQuerySchema.parse(req.query);

    const data = await getClientLoginsForMobile({
      page: query.page,
      pageSize: query.pageSize,
      search: query.search,
    });

    res.json(data);
  } catch (error) {
    console.error('Failed to fetch client logins for mobile:', error);
    next(error);
  }
}

/**
 * Update client login (limited fields - SUPERVISOR only)
 * PATCH /mobile/client-logins/:id
 */
export async function updateClientLoginForMobileHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const userRole = req.user?.role;
    const { id } = req.params;

    // Only supervisors can update client logins
    if (userRole !== 'SUPERVISOR') {
      return res.status(403).json({ error: 'Access denied. Supervisors only.' });
    }

    if (!id) {
      return res.status(400).json({ error: 'Client login ID is required' });
    }

    // Validate input (only allow specific fields)
    const input = UpdateClientLoginMobileSchema.parse(req.body);

    const user = req.user as { id: string; name: string };
    
    const updatedLogin = await updateClientLoginForMobile(
      id,
      input,
      user.id,
      user.name
    );

    res.json(updatedLogin);
  } catch (error) {
    console.error('Failed to update client login:', error);
    next(error);
  }
}
