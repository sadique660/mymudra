// src/modules/loan-types/loanTypes.service.ts
import { LoanTypesRepo } from "./loanTypes.repo.js";
import type { CreateLoanTypeInput, UpdateLoanTypeInput } from "./dto/loanType.dto.js";
import { logger } from "../../shared/utils/logger.js";

export const LoanTypesService = {
  async createLoanType(input: CreateLoanTypeInput) {
    logger.info({ input }, "Creating new loan type");

    const existing = await LoanTypesRepo.findByName(input.name);
    if (existing) throw new Error("Loan type with this name already exists");

    const created = await LoanTypesRepo.create(input);
    logger.info({ loanTypeId: created.id }, "Loan type created successfully");
    return created;
  },

  async getLoanTypes() {
    return LoanTypesRepo.findAll();
  },

  async getLoanTypeById(id: string) {
    const loanType = await LoanTypesRepo.findById(id);
    if (!loanType) throw new Error("Loan type not found");
    return loanType;
  },

  async updateLoanType(id: string, updates: UpdateLoanTypeInput) {
    logger.info({ loanTypeId: id, updates }, "Updating loan type");

    const existing = await this.getLoanTypeById(id);
    const updated = await LoanTypesRepo.update(id, updates);
    logger.info({ loanTypeId: id }, "Loan type updated successfully");
    return updated;
  },

  async deleteLoanType(id: string) {
    logger.info({ loanTypeId: id }, "Deleting loan type");

    const existing = await this.getLoanTypeById(id);
    await LoanTypesRepo.delete(id);
    logger.info({ loanTypeId: id }, "Loan type deleted successfully");
  },

  async toggleLoanTypeActive(id: string) {
    logger.info({ loanTypeId: id }, "Toggling loan type active status");

    const loanType = await this.getLoanTypeById(id);
    const newStatus = !loanType.isActive;

    const updated = await LoanTypesRepo.update(id, { isActive: newStatus });
    logger.info({ loanTypeId: id, isActive: newStatus }, "Loan type active status toggled successfully");
    return updated;
  },
};
