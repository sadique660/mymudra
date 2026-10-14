import type { Request, Response } from 'express';
import { InterestedClientsService } from './interested-clients.service.js';
import type { CreateInterestedClientInput } from '../dto/create-interested-client.dto.js';

export const InterestedClientsController = {
  create: async (req: Request, res: Response) => {
    try {
      const input = req.body as CreateInterestedClientInput;
      const result = await InterestedClientsService.create(input);
      res.status(201).json(result);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: message });
    }
  },

  getAll: async (req: Request, res: Response) => {
    try {
      const result = await InterestedClientsService.getAll();
      res.json(result);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: message });
    }
  },

  getAssigned: async (req: Request, res: Response) => {
    try {
      const result = await InterestedClientsService.getAssigned();
      res.json(result);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: message });
    }
  },

  assign: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { userId, reason = '' } = req.body;
      const result = await InterestedClientsService.assign(id as string, userId, reason || '');
      res.json(result);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: message });
    }
  },
};
