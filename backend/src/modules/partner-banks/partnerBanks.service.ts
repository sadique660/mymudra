// src/modules/partner-banks/partnerBanks.service.ts
import { PartnerBanksRepo } from "./partnerBanks.repo.js";
import type { CreatePartnerBankInput, UpdatePartnerBankInput } from "./dto/partnerBank.dto.js";
import { logger } from "../../shared/utils/logger.js";

export const PartnerBanksService = {
  async createPartnerBank(input: CreatePartnerBankInput) {
    logger.info({ input }, "Creating new partner bank");

    const existing = await PartnerBanksRepo.findByName(input.name);
    if (existing) throw new Error("Partner bank with this name already exists");

    const created = await PartnerBanksRepo.create(input);
    logger.info({ partnerBankId: created.id }, "Partner bank created successfully");
    return created;
  },

  async getPartnerBanks() {
    return PartnerBanksRepo.findAll();
  },

  async getPartnerBankById(id: string) {
    const bank = await PartnerBanksRepo.findById(id);
    if (!bank) throw new Error("Partner bank not found");
    return bank;
  },

  async updatePartnerBank(id: string, updates: UpdatePartnerBankInput) {
    logger.info({ partnerBankId: id, updates }, "Updating partner bank");

    const existing = await this.getPartnerBankById(id);
    const updated = await PartnerBanksRepo.update(id, updates);
    logger.info({ partnerBankId: id }, "Partner bank updated successfully");
    return updated;
  },

  async deletePartnerBank(id: string) {
    logger.info({ partnerBankId: id }, "Deleting partner bank");

    const existing = await this.getPartnerBankById(id);
    await PartnerBanksRepo.delete(id);
    logger.info({ partnerBankId: id }, "Partner bank deleted successfully");
  },

  async togglePartnerBankActive(id: string) {
    logger.info({ partnerBankId: id }, "Toggling partner bank active status");

    const bank = await this.getPartnerBankById(id);
    const newStatus = !bank.isActive;

    const updated = await PartnerBanksRepo.update(id, { isActive: newStatus });
    logger.info({ partnerBankId: id, isActive: newStatus }, "Partner bank active status toggled successfully");
    return updated;
  },
};
