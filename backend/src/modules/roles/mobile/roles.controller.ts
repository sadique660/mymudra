// src/modules/roles/mobile/roles.controller.ts
import type { Request, Response, NextFunction } from 'express';
import { RolesService } from '../roles.service.js';

export async function getRolesHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const roles = await RolesService.getAllRoles();
    // Mobile apps might prefer array response for simplicity
    res.json({ items: roles });
  } catch (error) {
    next(error);
  }
}

export async function getRoleHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });
    const role = await RolesService.getRoleById(id);
    res.json({ role });
  } catch (error) {
    next(error);
  }
}

export async function createRoleHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const role = await RolesService.createRole(req.body);
    res.status(201).json({ role });
  } catch (error) {
    next(error);
  }
}

export async function updateRoleHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });
    const role = await RolesService.updateRole(id, req.body);
    res.json({ role });
  } catch (error) {
    next(error);
  }
}

export async function deleteRoleHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });
    await RolesService.deleteRole(id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
