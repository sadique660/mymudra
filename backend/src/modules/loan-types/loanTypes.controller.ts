import type { Request, Response, NextFunction } from 'express';
import { LoanTypesService } from './loanTypes.service.js';
import { CreateLoanTypeSchema, UpdateLoanTypeSchema } from './dto/loanType.dto.js';

export async function createLoanTypeHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const input = CreateLoanTypeSchema.parse(req.body);
    const loanType = await LoanTypesService.createLoanType(input);
    res.status(201).json({ loanType });
  } catch (error) {
    next(error);
  }
}

export async function getLoanTypesHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const loanTypes = await LoanTypesService.getLoanTypes();
    res.json({ items: loanTypes });
  } catch (error) {
    next(error);
  }
}

export async function getLoanTypeHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });
    const loanType = await LoanTypesService.getLoanTypeById(id);
    res.json({ loanType });
  } catch (error) {
    next(error);
  }
}

export async function updateLoanTypeHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });
    const input = UpdateLoanTypeSchema.parse(req.body);
    const loanType = await LoanTypesService.updateLoanType(id, input);
    res.json({ loanType });
  } catch (error) {
    next(error);
  }
}

export async function deleteLoanTypeHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });
    await LoanTypesService.deleteLoanType(id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function toggleLoanTypeActiveHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID required' });
    const loanType = await LoanTypesService.toggleLoanTypeActive(id);
    res.json({ loanType });
  } catch (error) {
    next(error);
  }
}
