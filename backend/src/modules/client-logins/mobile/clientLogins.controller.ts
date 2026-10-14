// src/modules/client-logins/mobile/clientLogins.controller.ts
import type { Request, Response, NextFunction } from 'express';
import { MobileClientLoginService } from './clientLogin.service.js';
import { CreateClientLoginSchema, UpdateClientLoginSchema } from './clientLogin.dto.js';
import { logger } from '../../../shared/utils/logger.js';

/**
 * Mobile controller for client login operations
 * Handles HTTP requests for client onboarding from mobile application
 * Uses wrapped responses for mobile app compatibility
 */

/**
 * Create a new client login (onboard a converted lead)
 * POST /client-logins
 */
export async function createClientLoginHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const input = CreateClientLoginSchema.parse(req.body);
    const userId = (req as any).user?.id; // Get user ID from auth middleware
    
    const clientLogin = await MobileClientLoginService.createClientLogin(input, userId);
    
    // Mobile-friendly response format
    res.status(201).json({
      success: true,
      data: clientLogin,
      message: 'Client login created successfully',
    });
  } catch (error) {
    logger.error({ error }, 'Failed to create client login (mobile)');
    next(error);
  }
}

/**
 * Update an existing client login
 * PUT /client-logins/:id
 */
export async function updateClientLoginHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ 
        success: false,
        error: 'Client login ID is required',
      });
    }
    
    const input = UpdateClientLoginSchema.parse(req.body);
    const clientLogin = await MobileClientLoginService.updateClientLogin(id, input);
    
    // Mobile-friendly response format
    res.json({
      success: true,
      data: clientLogin,
      message: 'Client login updated successfully',
    });
  } catch (error) {
    logger.error({ error }, 'Failed to update client login (mobile)');
    next(error);
  }
}

/**
 * Get a client login by ID
 * GET /client-logins/:id
 */
export async function getClientLoginHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ 
        success: false,
        error: 'Client login ID is required',
      });
    }
    
    const clientLogin = await MobileClientLoginService.getClientLoginById(id);
    
    // Mobile-friendly response format
    res.json({
      success: true,
      data: clientLogin,
    });
  } catch (error) {
    logger.error({ error }, 'Failed to fetch client login (mobile)');
    next(error);
  }
}

/**
 * List all client logins
 * GET /client-logins
 */
export async function listClientLoginsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const clientLogins = await MobileClientLoginService.listClientLogins();
    
    // Mobile-friendly response format with wrapped array
    res.json({
      success: true,
      data: clientLogins,
      count: clientLogins.length,
    });
  } catch (error) {
    logger.error({ error }, 'Failed to list client logins (mobile)');
    next(error);
  }
}

/**
 * Get converted leads (available for client login creation)
 * GET /client-logins/converted-leads
 */
export async function getConvertedLeadsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const leads = await MobileClientLoginService.getConvertedLeads();
    
    // Mobile-friendly response format with wrapped array
    res.json({
      success: true,
      data: leads,
      count: leads.length,
    });
  } catch (error) {
    logger.error({ error }, 'Failed to fetch converted leads (mobile)');
    next(error);
  }
}

/**
 * Get stats for converted leads and client logins
 * GET /client-logins/stats
 */
export async function getStatsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user?.id;
    if (!userId) {
      return res.status(401).json({ 
        success: false,
        error: 'Unauthorized',
      });
    }
    
    const stats = await MobileClientLoginService.getConvertedLeadsStats(userId);
    
    // Mobile-friendly response format
    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    logger.error({ error }, 'Failed to fetch stats (mobile)');
    next(error);
  }
}

/**
 * Delete a client login
 * DELETE /client-logins/:id
 */
export async function deleteClientLoginHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ 
        success: false,
        error: 'Client login ID is required',
      });
    }
    
    await MobileClientLoginService.deleteClientLogin(id);
    
    // Mobile-friendly response format
    res.json({
      success: true,
      message: 'Client login deleted successfully',
    });
  } catch (error) {
    logger.error({ error }, 'Failed to delete client login (mobile)');
    next(error);
  }
}
