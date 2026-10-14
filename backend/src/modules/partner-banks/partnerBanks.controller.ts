import type { Request, Response, NextFunction } from 'express';
import { PartnerBanksService } from './partnerBanks.service.js';
import { CreatePartnerBankSchema, UpdatePartnerBankSchema } from './dto/partnerBank.dto.js';

export async function createPartnerBankHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const input = CreatePartnerBankSchema.parse(req.body);
    const bank = await PartnerBanksService.createPartnerBank(input);
    res.status(201).json({ bank });
  } catch (error) {
    next(error);
  }
}

export async function getPartnerBanksHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const banks = await PartnerBanksService.getPartnerBanks();
    res.json({ items: banks });
  } catch (error) {
    next(error);
  }
}

export async function getPartnerBankHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });
    const bank = await PartnerBanksService.getPartnerBankById(id);
    res.json({ bank });
  } catch (error) {
    next(error);
  }
}

export async function updatePartnerBankHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });
    const input = UpdatePartnerBankSchema.parse(req.body);
    const bank = await PartnerBanksService.updatePartnerBank(id, input);
    res.json({ bank });
  } catch (error) {
    next(error);
  }
}

export async function deletePartnerBankHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });
    await PartnerBanksService.deletePartnerBank(id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function togglePartnerBankActiveHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });
    const bank = await PartnerBanksService.togglePartnerBankActive(id);
    res.json({ bank });
  } catch (error) {
    next(error);
  }
}
