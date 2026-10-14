// src/modules/imports/imports.service.ts
import { LeadsService } from "../leads/leads.service.js";
import { LeadRowSchema } from "./dto/importLeads.dto.js";
import type { ImportLeadsInput, LeadRow } from "./dto/importLeads.dto.js";
import { logger } from "../../shared/utils/logger.js";

export const ImportsService = {
  async importLeads(input: ImportLeadsInput, userId: string) {
    logger.info({ userId, format: input.format }, "Starting leads import");

    // Parse file (assume CSV for simplicity, decode base64)
    const csvData = Buffer.from(input.file, 'base64').toString('utf-8');
    const rawRows: LeadRow[] = this.parseCSV(csvData);

    const results = { success: 0, failed: 0, errors: [] as string[] };

    for (let index = 0; index < rawRows.length; index++) {
      const raw = rawRows[index];
      try {
        // Validate each row against the import schema so only
        // firstName, phone, address, and city are mandatory.
        const row = LeadRowSchema.parse(raw);
        await LeadsService.createLead({
          firstName: row.firstName.trim(),
          lastName: row.lastName?.trim() || '',
          email: row.email?.trim(),
          phone: row.phone.trim(),
          secondaryPhone: row.secondaryPhone?.trim(), // Optional secondary phone
          address: row.address.trim(),
          city: row.city.trim(),
          state: row.state?.trim() || 'Unknown',  // Default if missing
          pincode: row.pincode?.trim() || '000000', // Default if missing
          score: 0, // Default score
        });
        results.success++;
      } catch (error: any) {
        results.failed++;
        results.errors.push(`Row ${index + 1}: ${error.message}`);
      }
    }

    logger.info({ results }, "Leads import completed");
    return results;
  },

  /**
   * Parses a CSV string into an array of LeadRow objects.
   * Assumes the first line is headers, and subsequent lines are data.
   * Handles basic CSV format without quotes or escaped commas.
   * @param csv - The CSV string to parse
   * @returns Array of LeadRow objects
   */
  parseCSV(csv: string): LeadRow[] {
    const lines = csv.split('\n').filter(line => line?.trim());
    if (lines.length < 1) return [];
    const headers = lines[0]?.split(',')?.map(h => h?.trim()) || [];

    const rows: LeadRow[] = [];
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      if (!line) continue;
      const values = line.split(',').map(v => v?.trim());
      const row: any = {};
      headers.forEach((header, index) => {
        row[header] = values[index] || undefined;
      });
      rows.push(row);
    }
    return rows;
  },
};
