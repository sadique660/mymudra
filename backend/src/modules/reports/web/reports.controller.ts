import type { Request, Response, NextFunction } from 'express';
import { WebReportsService, type DateFilter } from './reports.service.js';
import { logger } from '../../../shared/utils/logger.js';
import ExcelJS from 'exceljs';

/**
 * IST offset in milliseconds (UTC+5:30)
 */
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

function formatISTDateDMY(value: string | null): string {
  if (!value) return '-';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '-';
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).formatToParts(d);
  const day = parts.find((p) => p.type === 'day')?.value;
  const month = parts.find((p) => p.type === 'month')?.value;
  const year = parts.find((p) => p.type === 'year')?.value;
  if (!day || !month || !year) return '-';
  return `${day}/${month}/${year}`;
}

/**
 * Parse a YYYY-MM-DD string as the start of that day in IST (00:00:00 IST),
 * returning the corresponding UTC Date.
 */
function parseISTDateOnlyStart(value: string): Date {
  return new Date(`${value}T00:00:00+05:30`);
}

/**
 * Parse a YYYY-MM-DD string as the end of that day in IST (23:59:59.999 IST),
 * returning the corresponding UTC Date.
 */
function parseISTDateOnlyEnd(value: string): Date {
  return new Date(`${value}T23:59:59.999+05:30`);
}

function getISTNowStartOfDay(): Date {
  const nowUTC = Date.now();
  const nowIST = new Date(nowUTC + IST_OFFSET_MS);
  const y = nowIST.getUTCFullYear();
  const m = nowIST.getUTCMonth();
  const d = nowIST.getUTCDate();
  return new Date(Date.UTC(y, m, d, 0, 0, 0, 0) - IST_OFFSET_MS);
}

function getISTNowEndOfDay(): Date {
  const nowUTC = Date.now();
  const nowIST = new Date(nowUTC + IST_OFFSET_MS);
  const y = nowIST.getUTCFullYear();
  const m = nowIST.getUTCMonth();
  const d = nowIST.getUTCDate();
  return new Date(Date.UTC(y, m, d, 23, 59, 59, 999) - IST_OFFSET_MS);
}

function getISTStartOfMonth(): Date {
  const nowUTC = Date.now();
  const nowIST = new Date(nowUTC + IST_OFFSET_MS);
  const y = nowIST.getUTCFullYear();
  const m = nowIST.getUTCMonth();
  return new Date(Date.UTC(y, m, 1, 0, 0, 0, 0) - IST_OFFSET_MS);
}

function getDateRange(filters: DateFilter): { dateFrom: Date; dateTo: Date } {
  const dateTo = getISTNowEndOfDay();
  let dateFrom: Date;

  if (filters.period === 'daily') {
    dateFrom = getISTNowStartOfDay();
  } else if (filters.period === 'weekly') {
    dateFrom = new Date(getISTNowStartOfDay().getTime() - 6 * 24 * 60 * 60 * 1000);
  } else if (filters.period === '15days') {
    dateFrom = new Date(getISTNowStartOfDay().getTime() - 14 * 24 * 60 * 60 * 1000);
  } else if (filters.period === 'monthly') {
    dateFrom = getISTStartOfMonth();
  } else if (filters.period === 'custom' && filters.dateFrom && filters.dateTo) {
    dateFrom = parseISTDateOnlyStart(filters.dateFrom);
    return { dateFrom, dateTo: parseISTDateOnlyEnd(filters.dateTo) };
  } else {
    dateFrom = new Date(getISTNowStartOfDay().getTime() - 30 * 24 * 60 * 60 * 1000);
  }

  return { dateFrom, dateTo };
}

function columnNumberToName(colNum: number): string {
  let n = colNum;
  let name = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    name = String.fromCharCode(65 + rem) + name;
    n = Math.floor((n - 1) / 26);
  }
  return name;
}

export async function exportConversionRateReportVisualHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const filters = parseDateFilter(req.query);
    const report = await WebReportsService.getConversionRateReport(filters);

    const workbook = new ExcelJS.Workbook();

    const summarySheet = workbook.addWorksheet('Summary');
    summarySheet.columns = [
      { header: 'Metric', key: 'metric', width: 30 },
      { header: 'Value', key: 'value', width: 20 },
    ];
    summarySheet.addRows([
      { metric: 'Total Leads', value: report.summary.totalLeads },
      { metric: 'Converted', value: report.summary.convertedLeads },
      { metric: 'Conversion Rate', value: formatPercent2(report.summary.conversionRate) },
      { metric: 'Assigned', value: report.summary.assignedLeads },
      { metric: 'Unassigned', value: report.summary.unassignedLeads },
    ]);

    const assigneeSheet = workbook.addWorksheet('Conversion by Assignee');
    assigneeSheet.columns = [
      { header: 'User Name', key: 'userName', width: 25 },
      { header: 'Total Assigned', key: 'totalAssigned', width: 18 },
      { header: 'Converted', key: 'converted', width: 15 },
      { header: 'Conversion Rate', key: 'conversionRate', width: 18 },
    ];
    assigneeSheet.addRows(
      report.byAssignee.map((r) => ({
        userName: r.userName,
        totalAssigned: r.totalAssigned,
        converted: r.converted,
        conversionRate: formatPercent2(r.conversionRate),
      })),
    );

    const sourceSheet = workbook.addWorksheet('Conversion by Source');
    sourceSheet.columns = [
      { header: 'Source Type', key: 'sourceType', width: 18 },
      { header: 'Source Name', key: 'sourceName', width: 24 },
      { header: 'Total Leads', key: 'totalLeads', width: 15 },
      { header: 'Converted', key: 'converted', width: 15 },
      { header: 'Rate', key: 'conversionRate', width: 14 },
    ];
    sourceSheet.addRows(
      report.bySource.map((r) => ({
        sourceType: r.sourceType,
        sourceName: r.sourceName,
        totalLeads: r.totalLeads,
        converted: r.converted,
        conversionRate: formatPercent2(r.conversionRate),
      })),
    );

    const statusSheet = workbook.addWorksheet('Leads by Status');
    statusSheet.columns = [
      { header: 'Status', key: 'status', width: 28 },
      { header: 'Count', key: 'count', width: 14 },
    ];
    statusSheet.addRows(report.byStatus.map((r) => ({ status: r.status, count: r.count })));

    const timelineSheet = workbook.addWorksheet('Conversion Timeline');
    timelineSheet.columns = [
      { header: 'Date', key: 'date', width: 16 },
      { header: 'Total', key: 'total', width: 12 },
      { header: 'Converted', key: 'converted', width: 12 },
    ];
    timelineSheet.addRows(
      report.timeline.map((r) => ({
        date: formatISTDateDMY(r.date),
        total: r.total,
        converted: r.converted,
      })),
    );

    [summarySheet, assigneeSheet, sourceSheet, statusSheet, timelineSheet].forEach((sheet) => {
      sheet.getRow(1).font = { bold: true };
      sheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE0E0E0' },
      };
    });

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=conversion-rate-visual-${new Date().toISOString().split('T')[0]}.xlsx`,
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    logger.error({ error }, 'Failed to export visual conversion rate report');
    next(error);
  }
}

export async function exportConvertedLeadsReportVisualHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const filters = parseDateFilter(req.query);
    const report = await WebReportsService.getConvertedLeadsReport(filters);

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Converted Leads');

    sheet.columns = [
      { header: 'Client Name', key: 'clientName', width: 24 },
      { header: 'Phone', key: 'phone', width: 18 },
      { header: 'Email', key: 'email', width: 26 },
      { header: 'Location', key: 'location', width: 22 },
      { header: 'Source', key: 'source', width: 22 },
      { header: 'Source Type', key: 'sourceType', width: 16 },
      { header: 'Converted By', key: 'convertedByName', width: 22 },
      { header: 'Status', key: 'status', width: 14 },
      { header: 'Created At', key: 'createdAt', width: 16 },
      { header: 'Converted At', key: 'convertedAt', width: 16 },
    ];

    sheet.addRows(
      report.items.map((lead) => {
        const clientName = [lead.firstName, lead.lastName].filter(Boolean).join(' ') || 'N/A';
        const location = [lead.city, lead.state].filter(Boolean).join(', ') || '-';
        const source = lead.sourceName || '-';
        return {
          clientName,
          phone: lead.phone || '-',
          email: lead.email || '-',
          location,
          source,
          sourceType: lead.sourceType || '-',
          convertedByName: lead.convertedByName || '-',
          status: lead.status,
          createdAt: formatISTDateDMY(lead.createdAt),
          convertedAt: lead.convertedAt ? formatISTDateDMY(lead.convertedAt) : '-',
        };
      }),
    );

    sheet.getRow(1).font = { bold: true };
    sheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' },
    };

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=converted-leads-visual-${new Date().toISOString().split('T')[0]}.xlsx`,
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    logger.error({ error }, 'Failed to export visual converted leads report');
    next(error);
  }
}

export async function exportPostponedLeadsReportVisualHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const filters = parseDateFilter(req.query);
    const report = await WebReportsService.getPostponedLeadsReport(filters);

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Postponed Leads');

    sheet.columns = [
      { header: 'Client Name', key: 'clientName', width: 24 },
      { header: 'Phone', key: 'phone', width: 18 },
      { header: 'Location', key: 'location', width: 22 },
      { header: 'Source', key: 'source', width: 22 },
      { header: 'Source Type', key: 'sourceType', width: 16 },
      { header: 'Status Updated At', key: 'statusUpdatedAt', width: 18 },
    ];

    sheet.addRows(
      report.items.map((row) => {
        const clientName = [row.firstName, row.lastName].filter(Boolean).join(' ') || 'N/A';
        const location = [row.city, row.state].filter(Boolean).join(', ') || '-';
        return {
          clientName,
          phone: row.phone || '-',
          location,
          source: row.sourceName || '-',
          sourceType: row.sourceType || '-',
          statusUpdatedAt: row.statusUpdatedAt ? formatISTDateDMY(row.statusUpdatedAt) : '-',
        };
      }),
    );

    sheet.getRow(1).font = { bold: true };
    sheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' },
    };

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=postponed-leads-visual-${new Date().toISOString().split('T')[0]}.xlsx`,
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    logger.error({ error }, 'Failed to export visual postponed leads report');
    next(error);
  }
}

export async function exportTelecallerActivityReportVisualHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const filters = parseDateFilter(req.query);
    const report = await WebReportsService.getTelecallerActivityReport(filters);

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Telecaller Activity');

    sheet.columns = [
      { header: 'User Name', key: 'userName', width: 25 },
      { header: 'Role', key: 'role', width: 16 },
      { header: 'Total Leads', key: 'totalEvents', width: 14 },
      { header: 'Converted', key: 'converted', width: 12 },
      { header: 'Postponed', key: 'postponed', width: 12 },
      { header: 'Reassigned Field Visit', key: 'reassignedFieldVisit', width: 22 },
      { header: 'Reassigned Senior', key: 'reassignedSenior', width: 18 },
      { header: 'Reassigned Supervisor', key: 'reassignedSupervisor', width: 22 },
      { header: 'Other Activities', key: 'other', width: 16 },
    ];

    sheet.addRows(report.byTelecaller);

    sheet.getRow(1).font = { bold: true };
    sheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' },
    };

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=telecaller-activity-visual-${new Date().toISOString().split('T')[0]}.xlsx`,
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    logger.error({ error }, 'Failed to export visual telecaller activity report');
    next(error);
  }
}

function formatINRCurrency(value: number | null): string {
  if (value == null) return '-';
  return value.toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  });
}

function formatPercent2(value: number): string {
  if (Number.isNaN(value)) return '-';
  return `${value.toFixed(2)}%`;
}

/**
 * Parse date filter from query parameters
 */
function parseDateFilter(query: any): DateFilter {
  const { period, dateFrom, dateTo, partnerBankId } = query;
  
  const filter: DateFilter = {};
  
  if (period && ['daily', 'weekly', '15days', 'monthly', 'custom'].includes(period)) {
    filter.period = period as 'daily' | 'weekly' | '15days' | 'monthly' | 'custom';
  }

  if (dateFrom) filter.dateFrom = dateFrom as string;
  if (dateTo) filter.dateTo = dateTo as string;
  if (partnerBankId) (filter as any).partnerBankId = String(partnerBankId);
  
  return filter;
}

/**
 * GET /api/web/reports/disbursal/export-visual
 * Export disbursal report as XLSX matching the UI table formatting.
 */
export async function exportDisbursalReportVisualHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const filters = parseDateFilter(req.query);
    const report = await WebReportsService.getDisbursalReport(filters);

    const { dateFrom, dateTo } = getDateRange(filters);

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Disbursal Details');

    sheet.columns = [
      { header: 'Client Name', key: 'clientName', width: 24 },
      { header: 'Partner Bank', key: 'partnerBankName', width: 24 },
      { header: 'Loan Type', key: 'loanTypeName', width: 24 },
      { header: 'Login Amount', key: 'loginAmount', width: 18 },
      { header: 'Disbursed Amount', key: 'disbAmount', width: 18 },
      { header: 'Status', key: 'status', width: 14 },
      { header: 'LOSE/LOAN No', key: 'loseNo', width: 18 },
      { header: 'Login Date', key: 'loginDate', width: 16 },
      { header: 'Disbursed Date', key: 'disbursedDate', width: 16 },
    ];

    // Insert report date range row above the header
    const rangeText = `Report is from ${formatISTDateDMY(dateFrom.toISOString())} to ${formatISTDateDMY(
      dateTo.toISOString(),
    )}`;
    sheet.insertRow(1, [rangeText]);
    const lastColumn = columnNumberToName(sheet.columns.length);
    sheet.mergeCells(`A1:${lastColumn}1`);
    sheet.getRow(1).font = { bold: true };

    sheet.addRows(
      report.items.map((row) => ({
        clientName: row.clientName,
        partnerBankName: row.partnerBankName ?? '-',
        loanTypeName: row.loanTypeName ?? '-',
        loginAmount: formatINRCurrency(row.loginAmount),
        disbAmount: formatINRCurrency(row.disbAmount),
        status: row.status,
        loseNo: row.loseNo ?? '-',
        loginDate: formatISTDateDMY(row.loginDate),
        disbursedDate: formatISTDateDMY(row.disbursedDate),
      })),
    );

    // Totals row (as per UI: count + total login amount + total disbursed amount)
    sheet.addRow({
      clientName: '',
      partnerBankName: '',
      loanTypeName: '',
      loginAmount: '',
      disbAmount: '',
      status: '',
      loseNo: '',
      loginDate: '',
      disbursedDate: '',
    });
    sheet.addRow({
      clientName: 'TOTAL',
      partnerBankName: `Disbursals Count: ${report.summary.totalApprovedLogins}`,
      loanTypeName: '',
      loginAmount: formatINRCurrency(report.summary.totalLoginAmount),
      disbAmount: formatINRCurrency(report.summary.totalDisbursedAmount),
      status: '',
      loseNo: '',
      loginDate: '',
      disbursedDate: '',
    });

    // Header row is now row 2
    sheet.getRow(2).font = { bold: true };
    sheet.getRow(2).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' },
    };

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=disbursal-details-visual-${new Date()
        .toISOString()
        .split('T')[0]}.xlsx`,
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    logger.error({ error }, 'Failed to export visual disbursal report');
    next(error);
  }
}

/**
 * GET /api/reports/conversion-rate
 * Get conversion rate report
 */
export async function getConversionRateReportHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const filters = parseDateFilter(req.query);
    const report = await WebReportsService.getConversionRateReport(filters);
    res.json(report);
  } catch (error) {
    logger.error({ error }, 'Failed to generate conversion rate report');
    next(error);
  }
}

/**
 * GET /api/web/reports/postponed-leads
 * Get postponed leads report (leads currently in POSTPONED status)
 */
export async function getPostponedLeadsReportHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const filters = parseDateFilter(req.query);
    const report = await WebReportsService.getPostponedLeadsReport(filters);
    res.json(report);
  } catch (error) {
    logger.error({ error }, 'Failed to generate postponed leads report');
    next(error);
  }
}

/**
 * GET /api/web/reports/disbursal
 * Get disbursal report (approved client logins and disbursal amounts in period)
 */
export async function getDisbursalReportHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const filters = parseDateFilter(req.query);
    const report = await WebReportsService.getDisbursalReport(filters);
    res.json(report);
  } catch (error) {
    logger.error({ error }, 'Failed to generate disbursal report');
    next(error);
  }
}

/**
 * GET /api/reports/leads-by-source
 * Get leads by source report
 */
export async function getLeadsBySourceReportHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const filters = parseDateFilter(req.query);
    const report = await WebReportsService.getLeadsBySourceReport(filters);
    res.json(report);
  } catch (error) {
    logger.error({ error }, 'Failed to generate leads by source report');
    next(error);
  }
}

/**
 * GET /api/reports/lead-status
 * Get lead status distribution report
 */
export async function getLeadStatusReportHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const filters = parseDateFilter(req.query);
    const report = await WebReportsService.getLeadStatusReport(filters);
    res.json(report);
  } catch (error) {
    logger.error({ error }, 'Failed to generate lead status report');
    next(error);
  }
}

/**
 * GET /api/reports/lead-assignment
 * Get lead assignment performance report
 */
export async function getLeadAssignmentReportHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const filters = parseDateFilter(req.query);
    const report = await WebReportsService.getLeadAssignmentReport(filters);
    res.json(report);
  } catch (error) {
    logger.error({ error }, 'Failed to generate lead assignment report');
    next(error);
  }
}

/**
 * GET /api/web/reports/telecaller-activity
 * Get telecaller activity report (lead events by telecaller)
 */
export async function getTelecallerActivityReportHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const filters = parseDateFilter(req.query);
    const report = await WebReportsService.getTelecallerActivityReport(filters);
    res.json(report);
  } catch (error) {
    logger.error({ error }, 'Failed to generate telecaller activity report');
    next(error);
  }
}

/**
 * GET /api/web/reports/converted-leads
 * Get converted leads report (list of converted leads in period)
 */
export async function getConvertedLeadsReportHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const filters = parseDateFilter(req.query);
    const report = await WebReportsService.getConvertedLeadsReport(filters);
    res.json(report);
  } catch (error) {
    logger.error({ error }, 'Failed to generate converted leads report');
    next(error);
  }
}

/**
 * GET /api/reports/conversion-rate/export
 * Export conversion rate report as XLSX
 */
export async function exportConversionRateReportHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const filters = parseDateFilter(req.query);
    const report = await WebReportsService.getConversionRateReport(filters);

    // Create workbook
    const workbook = new ExcelJS.Workbook();
    
    // Summary Sheet
    const summarySheet = workbook.addWorksheet('Summary');
    summarySheet.columns = [
      { header: 'Metric', key: 'metric', width: 30 },
      { header: 'Value', key: 'value', width: 20 },
    ];
    summarySheet.addRows([
      { metric: 'Total Leads', value: report.summary.totalLeads },
      { metric: 'Converted Leads', value: report.summary.convertedLeads },
      { metric: 'Conversion Rate (%)', value: report.summary.conversionRate },
      { metric: 'Assigned Leads', value: report.summary.assignedLeads },
      { metric: 'Unassigned Leads', value: report.summary.unassignedLeads },
    ]);

    // By Assignee Sheet
    const assigneeSheet = workbook.addWorksheet('By Assignee');
    assigneeSheet.columns = [
      { header: 'User Name', key: 'userName', width: 25 },
      { header: 'Total Assigned', key: 'totalAssigned', width: 18 },
      { header: 'Converted', key: 'converted', width: 15 },
      { header: 'Conversion Rate (%)', key: 'conversionRate', width: 20 },
    ];
    assigneeSheet.addRows(report.byAssignee);

    // By Source Sheet
    const sourceSheet = workbook.addWorksheet('By Source');
    sourceSheet.columns = [
      { header: 'Source Type', key: 'sourceType', width: 20 },
      { header: 'Source Name', key: 'sourceName', width: 25 },
      { header: 'Total Leads', key: 'totalLeads', width: 15 },
      { header: 'Converted', key: 'converted', width: 15 },
      { header: 'Conversion Rate (%)', key: 'conversionRate', width: 20 },
    ];
    sourceSheet.addRows(report.bySource);

    // By Status Sheet
    const statusSheet = workbook.addWorksheet('By Status');
    statusSheet.columns = [
      { header: 'Status', key: 'status', width: 25 },
      { header: 'Count', key: 'count', width: 15 },
    ];
    statusSheet.addRows(report.byStatus);

    // Timeline Sheet
    const timelineSheet = workbook.addWorksheet('Timeline');
    timelineSheet.columns = [
      { header: 'Date', key: 'date', width: 15 },
      { header: 'Total Leads', key: 'total', width: 15 },
      { header: 'Converted', key: 'converted', width: 15 },
    ];
    timelineSheet.addRows(report.timeline);

    // Style headers
    [summarySheet, assigneeSheet, sourceSheet, statusSheet, timelineSheet].forEach(sheet => {
      sheet.getRow(1).font = { bold: true };
      sheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE0E0E0' },
      };
    });

    // Send file
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=conversion-rate-report-${new Date().toISOString().split('T')[0]}.xlsx`
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    logger.error({ error }, 'Failed to export conversion rate report');
    next(error);
  }
}

/**
 * GET /api/web/reports/telecaller-activity/export
 * Export telecaller activity report as XLSX
 */
export async function exportTelecallerActivityReportHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const filters = parseDateFilter(req.query);
    const report = await WebReportsService.getTelecallerActivityReport(filters);

    const workbook = new ExcelJS.Workbook();

    const summarySheet = workbook.addWorksheet('Summary');
    summarySheet.columns = [
      { header: 'Metric', key: 'metric', width: 30 },
      { header: 'Value', key: 'value', width: 20 },
    ];
    summarySheet.addRows([
      { metric: 'Total Events', value: report.summary.totalEvents },
      { metric: 'Unique Telecallers', value: report.summary.uniqueTelecallers },
    ]);

    const telecallerSheet = workbook.addWorksheet('By Telecaller');
    telecallerSheet.columns = [
      { header: 'User Name', key: 'userName', width: 25 },
      { header: 'Role', key: 'role', width: 15 },
      { header: 'Total Events', key: 'totalEvents', width: 15 },
      { header: 'Converted', key: 'converted', width: 15 },
      { header: 'Postponed', key: 'postponed', width: 15 },
      { header: 'Reassigned Field Visit', key: 'reassignedFieldVisit', width: 22 },
      { header: 'Reassigned Senior', key: 'reassignedSenior', width: 20 },
      { header: 'Reassigned Supervisor', key: 'reassignedSupervisor', width: 24 },
      { header: 'Other Events', key: 'other', width: 15 },
    ];
    telecallerSheet.addRows(report.byTelecaller);

    [summarySheet, telecallerSheet].forEach(sheet => {
      sheet.getRow(1).font = { bold: true };
      sheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE0E0E0' },
      };
    });

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=telecaller-activity-report-${new Date().toISOString().split('T')[0]}.xlsx`,
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    logger.error({ error }, 'Failed to export telecaller activity report');
    next(error);
  }
}

/**
 * GET /api/reports/leads-by-source/export
 * Export leads by source report as XLSX
 */
export async function exportLeadsBySourceReportHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const filters = parseDateFilter(req.query);
    const report = await WebReportsService.getLeadsBySourceReport(filters);

    const workbook = new ExcelJS.Workbook();
    
    // Summary Sheet
    const summarySheet = workbook.addWorksheet('Summary');
    summarySheet.columns = [
      { header: 'Source Type', key: 'sourceType', width: 25 },
      { header: 'Count', key: 'count', width: 15 },
    ];
    summarySheet.addRows(
      Object.entries(report.summary.bySourceType).map(([sourceType, count]) => ({
        sourceType,
        count,
      }))
    );

    // Details Sheet
    const detailsSheet = workbook.addWorksheet('Details');
    detailsSheet.columns = [
      { header: 'Source Type', key: 'sourceType', width: 20 },
      { header: 'Source Name', key: 'sourceName', width: 25 },
      { header: 'Source ID', key: 'sourceId', width: 20 },
      { header: 'Total Leads', key: 'count', width: 15 },
      { header: 'Converted', key: 'converted', width: 15 },
      { header: 'Conversion Rate (%)', key: 'conversionRate', width: 20 },
    ];
    detailsSheet.addRows(report.details);

    // By Creator Sheet
    const creatorSheet = workbook.addWorksheet('By Creator');
    creatorSheet.columns = [
      { header: 'User Name', key: 'userName', width: 25 },
      { header: 'Role', key: 'role', width: 20 },
      { header: 'Leads Created', key: 'leadsCreated', width: 18 },
      { header: 'Converted', key: 'converted', width: 15 },
    ];
    creatorSheet.addRows(report.byCreator);

    // Style headers
    [summarySheet, detailsSheet, creatorSheet].forEach(sheet => {
      sheet.getRow(1).font = { bold: true };
      sheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE0E0E0' },
      };
    });

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=leads-by-source-report-${new Date().toISOString().split('T')[0]}.xlsx`
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    logger.error({ error }, 'Failed to export leads by source report');
    next(error);
  }
}

/**
 * GET /api/reports/lead-status/export
 * Export lead status report as XLSX
 */
export async function exportLeadStatusReportHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const filters = parseDateFilter(req.query);
    const report = await WebReportsService.getLeadStatusReport(filters);

    const workbook = new ExcelJS.Workbook();
    
    const sheet = workbook.addWorksheet('Lead Status Distribution');
    sheet.columns = [
      { header: 'Status', key: 'status', width: 30 },
      { header: 'Count', key: 'count', width: 15 },
      { header: 'Percentage (%)', key: 'percentage', width: 18 },
    ];
    sheet.addRows(report.statusDistribution);

    // Style header
    sheet.getRow(1).font = { bold: true };
    sheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' },
    };

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=lead-status-report-${new Date().toISOString().split('T')[0]}.xlsx`
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    logger.error({ error }, 'Failed to export lead status report');
    next(error);
  }
}

/**
 * GET /api/reports/lead-assignment/export
 * Export lead assignment report as XLSX
 */
export async function exportLeadAssignmentReportHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const filters = parseDateFilter(req.query);
    const report = await WebReportsService.getLeadAssignmentReport(filters);

    const workbook = new ExcelJS.Workbook();
    
    // Summary Sheet
    const summarySheet = workbook.addWorksheet('Summary');
    summarySheet.columns = [
      { header: 'Metric', key: 'metric', width: 30 },
      { header: 'Value', key: 'value', width: 20 },
    ];
    summarySheet.addRows([
      { metric: 'Total Assignments', value: report.summary.totalAssignments },
      { metric: 'Unique Agents', value: report.summary.uniqueAgents },
      { metric: 'Average Leads Per Agent', value: report.summary.averageLeadsPerAgent },
    ]);

    // By Agent Sheet
    const agentSheet = workbook.addWorksheet('By Agent');
    agentSheet.columns = [
      { header: 'User Name', key: 'userName', width: 25 },
      { header: 'Role', key: 'role', width: 20 },
      { header: 'Total Assigned', key: 'totalAssigned', width: 18 },
      { header: 'Active Leads', key: 'activeLeads', width: 15 },
      { header: 'Converted Leads', key: 'convertedLeads', width: 18 },
      { header: 'Lost Leads', key: 'lostLeads', width: 15 },
      { header: 'Conversion Rate (%)', key: 'conversionRate', width: 20 },
    ];
    agentSheet.addRows(report.byAgent);

    // Style headers
    [summarySheet, agentSheet].forEach(sheet => {
      sheet.getRow(1).font = { bold: true };
      sheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE0E0E0' },
      };
    });

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=lead-assignment-report-${new Date().toISOString().split('T')[0]}.xlsx`
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    logger.error({ error }, 'Failed to export lead assignment report');
    next(error);
  }
}

/**
 * GET /api/web/reports/converted-leads/export
 * Export converted leads report as XLSX
 */
export async function exportConvertedLeadsReportHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const filters = parseDateFilter(req.query);
    const report = await WebReportsService.getConvertedLeadsReport(filters);

    const workbook = new ExcelJS.Workbook();

    // Summary Sheet
    const summarySheet = workbook.addWorksheet('Summary');
    summarySheet.columns = [
      { header: 'Metric', key: 'metric', width: 30 },
      { header: 'Value', key: 'value', width: 20 },
    ];
    summarySheet.addRows([
      { metric: 'Total Converted Leads', value: report.summary.totalConvertedLeads },
    ]);

    // Details Sheet
    const detailsSheet = workbook.addWorksheet('Converted Leads');
    detailsSheet.columns = [
      { header: 'Lead ID', key: 'id', width: 24 },
      { header: 'First Name', key: 'firstName', width: 18 },
      { header: 'Last Name', key: 'lastName', width: 18 },
      { header: 'Phone', key: 'phone', width: 18 },
      { header: 'Email', key: 'email', width: 24 },
      { header: 'City', key: 'city', width: 16 },
      { header: 'State', key: 'state', width: 16 },
      { header: 'Source Name', key: 'sourceName', width: 24 },
      { header: 'Source Type', key: 'sourceType', width: 18 },
      { header: 'Status', key: 'status', width: 14 },
      { header: 'Created At', key: 'createdAt', width: 24 },
      { header: 'Converted At', key: 'convertedAt', width: 24 },
      { header: 'Converted By', key: 'convertedByName', width: 24 },
    ];

    detailsSheet.addRows(report.items.map((item) => ({
      ...item,
      createdAt: item.createdAt,
      convertedAt: item.convertedAt ?? '',
    })));

    // Style headers
    [summarySheet, detailsSheet].forEach((sheet) => {
      sheet.getRow(1).font = { bold: true };
      sheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE0E0E0' },
      };
    });

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=converted-leads-report-${new Date()
        .toISOString()
        .split('T')[0]}.xlsx`,
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    logger.error({ error }, 'Failed to export converted leads report');
    next(error);
  }
}

/**
 * GET /api/web/reports/disbursal/export
 * Export disbursal report as XLSX
 */
export async function exportDisbursalReportHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const filters = parseDateFilter(req.query);
    const report = await WebReportsService.getDisbursalReport(filters);

    const workbook = new ExcelJS.Workbook();

    // Summary Sheet
    const summarySheet = workbook.addWorksheet('Summary');
    summarySheet.columns = [
      { header: 'Metric', key: 'metric', width: 30 },
      { header: 'Value', key: 'value', width: 20 },
    ];
    summarySheet.addRows([
      { metric: 'Total Approved Logins', value: report.summary.totalApprovedLogins },
      { metric: 'Total Disbursed Amount', value: report.summary.totalDisbursedAmount },
      { metric: 'Total Login Amount', value: report.summary.totalLoginAmount },
      { metric: 'Rejected Client Logins', value: report.summary.rejectedLogins },
    ]);

    // Details Sheet
    const detailsSheet = workbook.addWorksheet('Disbursals');
    detailsSheet.columns = [
      { header: 'Client Name', key: 'clientName', width: 24 },
      { header: 'Partner Bank', key: 'partnerBankName', width: 24 },
      { header: 'Loan Type', key: 'loanTypeName', width: 24 },
      { header: 'Login Amount', key: 'loginAmount', width: 18 },
      { header: 'Disbursed Amount', key: 'disbAmount', width: 18 },
      { header: 'Status', key: 'status', width: 14 },
      { header: 'Login Date', key: 'loginDate', width: 24 },
      { header: 'Disbursed Date', key: 'disbursedDate', width: 24 },
    ];

    detailsSheet.addRows(report.items);

    // Style headers
    [summarySheet, detailsSheet].forEach((sheet) => {
      sheet.getRow(1).font = { bold: true };
      sheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE0E0E0' },
      };
    });

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=disbursal-report-${new Date()
        .toISOString()
        .split('T')[0]}.xlsx`,
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    logger.error({ error }, 'Failed to export disbursal report');
    next(error);
  }
}

/**
 * GET /api/web/reports/postponed-leads/export
 * Export postponed leads report as XLSX
 */
export async function exportPostponedLeadsReportHandler(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const filters = parseDateFilter(req.query);
    const report = await WebReportsService.getPostponedLeadsReport(filters);

    const workbook = new ExcelJS.Workbook();

    // Summary Sheet
    const summarySheet = workbook.addWorksheet('Summary');
    summarySheet.columns = [
      { header: 'Metric', key: 'metric', width: 30 },
      { header: 'Value', key: 'value', width: 20 },
    ];
    summarySheet.addRows([
      { metric: 'Total Postponed Leads', value: report.summary.totalPostponedLeads },
    ]);

    // Details Sheet
    const detailsSheet = workbook.addWorksheet('Postponed Leads');
    detailsSheet.columns = [
      { header: 'Lead ID', key: 'id', width: 24 },
      { header: 'First Name', key: 'firstName', width: 18 },
      { header: 'Last Name', key: 'lastName', width: 18 },
      { header: 'Phone', key: 'phone', width: 18 },
      { header: 'City', key: 'city', width: 16 },
      { header: 'State', key: 'state', width: 16 },
      { header: 'Source Name', key: 'sourceName', width: 24 },
      { header: 'Source Type', key: 'sourceType', width: 18 },
      { header: 'Status Updated At', key: 'statusUpdatedAt', width: 24 },
    ];

    detailsSheet.addRows(report.items);

    // Style headers
    [summarySheet, detailsSheet].forEach((sheet) => {
      sheet.getRow(1).font = { bold: true };
      sheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE0E0E0' },
      };
    });

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=postponed-leads-report-${new Date()
        .toISOString()
        .split('T')[0]}.xlsx`,
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    logger.error({ error }, 'Failed to export postponed leads report');
    next(error);
  }
}
