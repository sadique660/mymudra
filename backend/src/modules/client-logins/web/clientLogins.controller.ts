// src/modules/client-logins/web/clientLogins.controller.ts
import type { Request, Response, NextFunction } from 'express';
import { 
  createClientLogin, 
  getClientLogins, 
  getClientLoginById, 
  updateClientLogin, 
  deleteClientLogin, 
  getConvertedLeads,
  addClientLoginDocuments,
  getClientLoginDocuments,
} from './clientLogin.service.js';
import { CreateClientLoginSchema, UpdateClientLoginSchema } from './clientLogin.dto.js';
import { logger } from '../../../shared/utils/logger.js';
import { saveClientDocumentFile } from '../../../shared/utils/imageUpload.js';
import { z } from 'zod';

/**
 * Web controller for client login operations
 * Handles HTTP requests for client onboarding from web application
 */

/**
 * Create a new client login (onboard a converted lead)
 * POST /client-logins
 */
export async function createClientLoginHandler(req: Request, res: Response, next: NextFunction) {
  console.log('\n=== CREATE CLIENT LOGIN - BACKEND CONTROLLER ===');
  console.log('Received request body:', JSON.stringify(req.body, null, 2));
  console.log('User from JWT:', req.user);
  
  try {
    console.log('Validating input with CreateClientLoginSchema...');
    const input = CreateClientLoginSchema.parse(req.body);
    console.log('Validation successful. Parsed input:', JSON.stringify(input, null, 2));
    
    const user = req.user as { id: string; name: string };
    console.log('User ID:', user?.id, 'User Name:', user?.name);
    
    if (!user?.id || !user?.name) {
      console.error('ERROR: User information missing from JWT');
      throw new Error('Authenticated user information missing');
    }
    
    // Prepare the data object with only basic fields allowed at creation
    const data = {
      leadId: input.leadId,
      clientName: input.clientName,
      loanTypeId: input.loanTypeId || null,
      partnerBankId: input.partnerBankId || null,
      smId: input.smId || null,
      bankLocation: input.bankLocation || null,
      loseNo: input.loseNo || null,
      loginAmount: input.loginAmount || null,
      smName: input.smName || null,
    };
    
    console.log('Data prepared for service:', JSON.stringify(data, null, 2));
    console.log('Calling createClientLogin service...');
    
    const clientLogin = await createClientLogin(data, user.id, user.name);
    console.log('Service returned successfully:', JSON.stringify(clientLogin, null, 2));
    
    res.status(201).json(clientLogin);
  } catch (error) {
    console.error('\n=== CREATE CLIENT LOGIN - CONTROLLER ERROR ===');
    console.error('Error details:', error);
    console.error('Error name:', (error as any)?.name);
    console.error('Error message:', (error as any)?.message);
    console.error('Error stack:', (error as any)?.stack);
    if ((error as any)?.issues) {
      console.error('Zod validation errors:', JSON.stringify((error as any).issues, null, 2));
    }
    
    logger.error({ 
      error,
      body: req.body,
      user: req.user 
    }, 'Failed to create client login');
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
    const input = UpdateClientLoginSchema.parse(req.body);
    const user = req.user as { id?: string; name?: string };
    
    if (!user?.id || !user?.name) {
      return res.status(400).json({ error: 'Authenticated user information missing' });
    }
    
    // Pass all updateable fields from the validated input
    const clientLogin = await updateClientLogin(
      id as string,
      input,
      user.id,
      user.name
    );
    
    res.json(clientLogin);
  } catch (error) {
    logger.error({ error }, 'Failed to update client login');
    next(error);
  }
}

const UpdateClientLoginRemarksSchema = z.object({
  remarks: z.string(),
});

/**
 * Update remarks for a client login
 * PATCH /client-logins/:id/remarks
 */
export async function updateClientLoginRemarksHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ error: 'Client login ID is required' });
    }

    const { remarks } = UpdateClientLoginRemarksSchema.parse(req.body);
    const trimmed = (remarks ?? '').toString().trim();
    if (!trimmed) {
      return res.status(400).json({ error: 'Remarks cannot be empty' });
    }

    const user = req.user as { id?: string; name?: string };
    if (!user?.id || !user?.name) {
      return res.status(400).json({ error: 'Authenticated user information missing' });
    }

    const clientLogin = await updateClientLogin(id, { remarks: trimmed }, user.id, user.name);
    return res.json(clientLogin);
  } catch (error) {
    logger.error({ error }, 'Failed to update client login remarks');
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
      return res.status(400).json({ error: 'Client login ID is required' });
    }
    const clientLogin = await getClientLoginById(id);
    
    if (!clientLogin) {
      return res.status(404).json({ error: 'Client login not found' });
    }
    
    res.json(clientLogin);
  } catch (error) {
    logger.error({ error }, 'Failed to fetch client login');
    next(error);
  }
}

/**
 * List all client logins with optional pagination, search, and status filter
 * GET /client-logins?page=1&pageSize=20&search=john&status=REJECTED
 */
export async function listClientLoginsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const params: { page?: number; pageSize?: number; search?: string; status?: string } = {};
    
    if (req.query.page) params.page = parseInt(req.query.page as string);
    if (req.query.pageSize) params.pageSize = parseInt(req.query.pageSize as string);
    if (req.query.search) params.search = req.query.search as string;
    if (req.query.status) params.status = req.query.status as string;

    const result = await getClientLogins(Object.keys(params).length > 0 ? params : undefined);
    res.json(result);
  } catch (error) {
    logger.error({ error }, 'Failed to list client logins');
    next(error);
  }
}

/**
 * Get converted leads (available for client login creation) with optional pagination and search
 * GET /client-logins/converted-leads?page=1&pageSize=20&search=john
 */
export async function getConvertedLeadsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const params: { page?: number; pageSize?: number; search?: string } = {};
    
    if (req.query.page) params.page = parseInt(req.query.page as string);
    if (req.query.pageSize) params.pageSize = parseInt(req.query.pageSize as string);
    if (req.query.search) params.search = req.query.search as string;

    const result = await getConvertedLeads(Object.keys(params).length > 0 ? params : undefined);
    res.json(result);
  } catch (error: unknown) {
    const err = error as Error;
    logger.error({ 
      error: err.message,
      stack: err.stack,
      message: 'Failed to fetch converted leads',
      query: 'Prisma.lead.findMany()'
    }, 'Converted leads error');
    next(err);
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
      return res.status(400).json({ error: 'Client login ID is required' });
    }

    const existing = await getClientLoginById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Client login not found' });
    }
    if (existing.status === 'DISBURSED') {
      return res.status(400).json({ error: 'Cannot delete a DISBURSED client login' });
    }

    await deleteClientLogin(id);
    res.status(204).send();
  } catch (error) {
    logger.error({ error }, 'Failed to delete client login');
    next(error);
  }
}

/**
 * Upload one or more documents for a client login
 * POST /client-logins/:id/documents
 */
export async function uploadClientLoginDocumentsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ error: 'Client login ID is required' });
    }

    const files = (req.files as Express.Multer.File[] | undefined) || [];
    if (!files || files.length === 0) {
      return res.status(400).json({ error: 'At least one document file is required' });
    }

    const rawTitles = (req.body?.titles ?? req.body?.title) as string | string[] | undefined;
    const titles: string[] = Array.isArray(rawTitles)
      ? rawTitles
      : typeof rawTitles === 'string'
      ? [rawTitles]
      : [];

    const user = req.user as { id?: string } | undefined;

    console.log('[uploadClientLoginDocumentsHandler] Incoming upload', {
      clientLoginId: id,
      userId: user?.id,
      fileCount: files.length,
      titles: Array.isArray(rawTitles) ? rawTitles : rawTitles ? [rawTitles] : [],
    });

    const docsInput = await Promise.all(
      files.map(async (file, index) => {
        const saved = await saveClientDocumentFile(file);
        const rawTitle = titles[index] ?? file.originalname;
        const title = (rawTitle || file.originalname).toString().trim().slice(0, 191) || 'Document';

        return {
          title,
          filePath: saved.relativePath,
          mimeType: saved.mimeType,
          size: saved.size,
          uploadedById: user?.id ?? null,
        };
      }),
    );

    console.log('[uploadClientLoginDocumentsHandler] docsInput built', {
      clientLoginId: id,
      docsCount: docsInput.length,
      docsPreview: docsInput.map((d, i) => ({ index: i, title: d.title, filePath: d.filePath, size: d.size })),
    });

    const created = await addClientLoginDocuments(id, docsInput);

    console.log('[uploadClientLoginDocumentsHandler] addClientLoginDocuments result', {
      createdCount: created.length,
      ids: created.map((d: any) => d.id),
    });

    return res.status(201).json({ items: created });
  } catch (error) {
    logger.error({ error }, 'Failed to upload client login documents');
    console.error('[uploadClientLoginDocumentsHandler] Error during upload', error);
    next(error);
  }
}

/**
 * List documents for a client login
 * GET /client-logins/:id/documents
 */
export async function listClientLoginDocumentsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ error: 'Client login ID is required' });
    }

    const items = await getClientLoginDocuments(id);
    return res.json({ items });
  } catch (error) {
    logger.error({ error }, 'Failed to list client login documents');
    next(error);
  }
}
