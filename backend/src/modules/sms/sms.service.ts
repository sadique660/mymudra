// src/modules/sms/sms.service.ts
import type { SendSmsInput } from "./dto/sendSms.dto.js";
import { logger } from "../../shared/utils/logger.js";
import { prisma } from "../../shared/utils/prismaClient.js";

export const SmsService = {
  async sendSms(input: SendSmsInput, userId?: string) {
    logger.info({ to: input.to, type: input.type, userId }, "Sending SMS");

    // Placeholder for SMS provider integration (e.g., Twilio, AWS SNS)
    // For now, just log and simulate success
    try {
      // Simulate API call to SMS provider
      await this.simulateSmsSend(input);

      logger.info({ to: input.to }, "SMS sent successfully");
      return { success: true, messageId: `msg_${Date.now()}` };
    } catch (error: any) {
      logger.error({ error: error.message, to: input.to }, "SMS send failed");
      throw new Error("Failed to send SMS");
    }
  },

  async simulateSmsSend(input: SendSmsInput) {
    // Simulate delay and random failure
    await new Promise(resolve => setTimeout(resolve, 100));
    if (Math.random() < 0.05) { // 5% failure rate
      throw new Error("SMS provider error");
    }
  },

  async getAllSMs() {
    logger.info("Getting all sales managers");
    return prisma.sM.findMany({
      orderBy: { createdAt: 'desc' },
    });
  },

  async createSM(data: { name: string; email?: string | undefined; phone?: string | undefined }) {
    logger.info({ data }, "Creating sales manager");
    const sm = await prisma.sM.create({
      data: {
        name: data.name,
        email: data.email || null,
        phone: data.phone || null,
      },
    });
    logger.info({ smId: sm.id }, "Sales manager created successfully");
    return sm;
  },

  async updateSM(id: string, data: { name?: string | undefined; email?: string | undefined; phone?: string | undefined }) {
    logger.info({ smId: id, data }, "Updating sales manager");
    
    const updateData: any = {};
    if (data.name !== undefined) updateData.name = data.name;
    if (data.email !== undefined) updateData.email = data.email;
    if (data.phone !== undefined) updateData.phone = data.phone;

    const sm = await prisma.sM.update({
      where: { id },
      data: updateData,
    });
    logger.info({ smId: id }, "Sales manager updated successfully");
    return sm;
  },

  async deleteSM(id: string) {
    logger.info({ smId: id }, "Deleting sales manager");
    await prisma.sM.delete({
      where: { id },
    });
    logger.info({ smId: id }, "Sales manager deleted successfully");
  },

  async toggleSMActive(id: string) {
    logger.info({ smId: id }, "Toggling sales manager active status");
    const current = await prisma.sM.findUnique({
      where: { id },
      select: { isActive: true },
    });
    if (!current) throw new Error("Sales manager not found");

    const sm = await prisma.sM.update({
      where: { id },
      data: { isActive: !current.isActive },
    });
    logger.info({ smId: id, isActive: sm.isActive }, "Sales manager status toggled successfully");
    return sm;
  },
};
