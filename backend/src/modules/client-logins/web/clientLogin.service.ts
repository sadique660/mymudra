// src/modules/client-logins/web/clientLogin.service.ts
import { Prisma, PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function parseClientLoginDate(value: string): Date {
  const raw = value.trim();

  const dmy = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/);
  if (dmy) {
    const day = Number(dmy[1]);
    const month = Number(dmy[2]);
    const yearRaw = Number(dmy[3]);
    const year = yearRaw < 100 ? 2000 + yearRaw : yearRaw;
    const parsed = new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));
    if (Number.isNaN(parsed.getTime()) || year < 2000) {
      throw new Error(`Invalid date: ${raw}`);
    }
    return parsed;
  }

  const dateOnly = raw.match(/^\d{4}-\d{2}-\d{2}$/);
  if (dateOnly) {
    const parsed = new Date(`${raw}T00:00:00.000Z`);
    const year = parsed.getUTCFullYear();
    if (Number.isNaN(parsed.getTime()) || year < 2000) {
      throw new Error(`Invalid date: ${raw}`);
    }
    return parsed;
  }

  const parsed = new Date(raw);
  const year = parsed.getUTCFullYear();
  if (Number.isNaN(parsed.getTime()) || year < 2000) {
    throw new Error(`Invalid date: ${raw}`);
  }
  return parsed;
}

interface ClientLoginWithRelations {
  id: string;
  leadId: string;
  clientName: string;
  createdById: string;
  createdByName: string;
  updatedById?: string | null;
  updatedByName?: string | null;
  convertedById?: string | null;
  convertedByName?: string | null;
  loanTypeId: string | null;
  partnerBankId: string | null;
  smId: string | null;
  bankLocation: string | null;
  loginAmount: number | null;
  disbAmount: number | null;
  status: string;
  loanType?: { id: string; name: string } | null;
  partnerBank?: { id: string; name: string } | null;
  sm?: { id: string; name: string } | null;
  lead?: { id: string; firstName?: string | null; lastName?: string | null } | null;
  loseNo?: string | null;
  loginDate?: string | null;
  roi?: number | null;
  tenure?: number | null;
  disbursedDate?: string | null;
  smName?: string | null;
  insuranceAmount?: number | null;
  insuranceName?: string | null;
  emiStartDate?: string | null;
  emiEndDate?: string | null;
  rejectRemark?: string | null;
  remarks?: string | null;
}

export const createClientLogin = async (
  input: {
    leadId: string;
    clientName: string;
    loanTypeId?: string | null;
    partnerBankId?: string | null;
    smId?: string | null;
    bankLocation?: string | null;
    loseNo?: string | null;
    loginDate?: string | null;
    loginAmount?: number | null;
    disbAmount?: number | null;
    roi?: number | null;
    tenure?: number | null;
    disbursedDate?: string | null;
    smName?: string | null;
    insuranceAmount?: number | null;
    insuranceName?: string | null;
    emiStartDate?: string | null;
    emiEndDate?: string | null;
    rejectRemark?: string | null;
    customerDocuments?: any;
  },
  userId: string,
  userName: string
): Promise<ClientLoginWithRelations> => {
  console.log('\n=== CREATE CLIENT LOGIN - SERVICE ===');
  console.log('Input received:', JSON.stringify(input, null, 2));
  console.log('User ID:', userId, 'User Name:', userName);
  // Fetch lead to copy convertedBy information
  const lead = await prisma.lead.findUnique({
    where: { id: input.leadId },
    select: { convertedById: true, convertedBy: { select: { name: true } } },
  });
  console.log('Building Prisma data object...');
  const data: any = {
    lead: { connect: { id: input.leadId } },
    clientName: input.clientName,
    bankLocation: input.bankLocation ?? null,
    loseNo: input.loseNo ?? null,
    loginDate: input.loginDate ? parseClientLoginDate(input.loginDate) : null,
    loginAmount: input.loginAmount ?? null,
    disbAmount: input.disbAmount ?? null,
    roi: input.roi ?? null,
    tenure: input.tenure ?? null,
    disbursedDate: input.disbursedDate ? parseClientLoginDate(input.disbursedDate) : null,
    smName: input.smName ?? null,
    insuranceAmount: input.insuranceAmount ?? null,
    insuranceName: input.insuranceName ?? null,
    emiStartDate: input.emiStartDate ? parseClientLoginDate(input.emiStartDate) : null,
    emiEndDate: input.emiEndDate ? parseClientLoginDate(input.emiEndDate) : null,
    rejectRemark: input.rejectRemark ?? null,
    customerDocuments: input.customerDocuments ?? null,
    createdById: userId,
    createdByName: userName,
    convertedById: lead?.convertedById ?? null,
    convertedByName: lead?.convertedBy?.name ?? null,
    status: 'PENDING'
  };
  console.log('Prisma data prepared (dates converted):', JSON.stringify(data, null, 2));

  // Handle optional relations
  console.log('Checking optional relations...');
  if (input.loanTypeId) {
    console.log('Connecting loanType:', input.loanTypeId);
    data.loanType = { connect: { id: input.loanTypeId } };
  }
  if (input.partnerBankId) {
    console.log('Connecting partnerBank:', input.partnerBankId);
    data.partnerBank = { connect: { id: input.partnerBankId } };
  }
  if (input.smId) {
    console.log('Connecting sm:', input.smId);
    data.sm = { connect: { id: input.smId } };
  }

  console.log('Calling Prisma create...');
  try {
    const result = await prisma.clientLogin.create({
      data,
      include: {
        loanType: { select: { id: true, name: true } },
        partnerBank: { select: { id: true, name: true } },
        sm: { select: { id: true, name: true } },
        lead: { select: { id: true, firstName: true, lastName: true } }
      }
    });
    console.log('Prisma create successful. Raw result:', JSON.stringify(result, null, 2));

    // Properly convert all Date fields to ISO strings
    console.log('Converting dates to ISO strings...');
    const response: ClientLoginWithRelations = {
      ...result,
      loginDate: result.loginDate?.toISOString() ?? null,
      disbursedDate: result.disbursedDate?.toISOString() ?? null,
      emiStartDate: result.emiStartDate?.toISOString() ?? null,
      emiEndDate: result.emiEndDate?.toISOString() ?? null,
      // Ensure all other fields match the interface
      loanTypeId: result.loanTypeId,
      partnerBankId: result.partnerBankId,
      smId: result.smId,
      bankLocation: result.bankLocation,
      loginAmount: result.loginAmount,
      disbAmount: result.disbAmount,
      status: result.status,
      loanType: result.loanType,
      partnerBank: result.partnerBank,
      sm: result.sm,
      lead: result.lead,
      loseNo: result.loseNo,
      roi: result.roi,
      tenure: result.tenure,
      smName: result.smName,
      insuranceAmount: result.insuranceAmount,
      insuranceName: result.insuranceName,
      rejectRemark: result.rejectRemark,
      remarks: result.remarks
    };
    console.log('Final response to return:', JSON.stringify(response, null, 2));

    return response;
  } catch (prismaError) {
    console.error('\n=== PRISMA CREATE ERROR ===');
    console.error('Error:', prismaError);
    console.error('Error name:', (prismaError as any)?.name);
    console.error('Error message:', (prismaError as any)?.message);
    console.error('Error code:', (prismaError as any)?.code);
    console.error('Error meta:', (prismaError as any)?.meta);
    throw prismaError;
  }
};

export const getClientLogins = async (params?: {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
}): Promise<{ items: ClientLoginWithRelations[]; pagination?: any }> => {
  // If no pagination params, return all (for backward compatibility)
  if (!params || (!params.page && !params.pageSize)) {
    const results = await prisma.clientLogin.findMany({
      include: {
        loanType: { select: { id: true, name: true } },
        partnerBank: { select: { id: true, name: true } },
        sm: { select: { id: true, name: true } },
        lead: { 
          select: { 
            id: true, 
            firstName: true, 
            lastName: true, 
            phone: true,
            convertedById: true,
            convertedBy: { select: { name: true } },
          } 
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    // Convert Date objects to ISO strings
    const items = results.map((result: any) => ({
      ...result,
      loginDate: result.loginDate?.toISOString() ?? null,
      disbursedDate: result.disbursedDate?.toISOString() ?? null,
      emiStartDate: result.emiStartDate?.toISOString() ?? null,
      emiEndDate: result.emiEndDate?.toISOString() ?? null,
      convertedById: result.convertedById ?? (result as any).lead?.convertedById ?? null,
      convertedByName: result.convertedByName ?? (result as any).lead?.convertedBy?.name ?? null,
    }));

    return { items };
  }

  // Pagination & filters
  const page = params.page || 1;
  const pageSize = params.pageSize || 20;
  const search = params.search || '';
  const status = params.status || '';
  const skip = (page - 1) * pageSize;

  // Build where clause
  const whereClause: any = {};

  if (status) {
    whereClause.status = status;
  }

  if (search) {
    whereClause.OR = [
      { clientName: { contains: search } },
      { bankLocation: { contains: search } },
      { loseNo: { contains: search } },
    ];
  }

  // Get total count
  const totalCount = await prisma.clientLogin.count({ where: whereClause });

  // Fetch client logins with pagination
  const results = await prisma.clientLogin.findMany({
    where: whereClause,
    include: {
      loanType: { select: { id: true, name: true } },
      partnerBank: { select: { id: true, name: true } },
      sm: { select: { id: true, name: true } },
      lead: { 
        select: { 
          id: true, 
          firstName: true, 
          lastName: true, 
          phone: true,
          convertedById: true,
          convertedBy: { select: { name: true } },
        } 
      }
    },
    orderBy: { createdAt: 'desc' },
    skip,
    take: pageSize,
  });

  // Convert Date objects to ISO strings
  const items = results.map((result: any) => ({
    ...result,
    loginDate: result.loginDate?.toISOString() ?? null,
    disbursedDate: result.disbursedDate?.toISOString() ?? null,
    emiStartDate: result.emiStartDate?.toISOString() ?? null,
    emiEndDate: result.emiEndDate?.toISOString() ?? null,
    convertedById: result.convertedById ?? (result as any).lead?.convertedById ?? null,
    convertedByName: result.convertedByName ?? (result as any).lead?.convertedBy?.name ?? null,
  }));

  return {
    items,
    pagination: {
      page,
      pageSize,
      totalCount,
      totalPages: Math.ceil(totalCount / pageSize),
    }
  };
};

export const getClientLoginById = async (id: string): Promise<ClientLoginWithRelations | null> => {
  const result = await prisma.clientLogin.findUnique({
    where: { id },
    include: {
      loanType: { select: { id: true, name: true } },
      partnerBank: { select: { id: true, name: true } },
      sm: { select: { id: true, name: true } },
      lead: { select: { id: true, firstName: true, lastName: true } }
    }
  });

  if (!result) return null;

  // Convert Date objects to ISO strings
  return {
    ...result,
    loginDate: result.loginDate?.toISOString() ?? null,
    disbursedDate: result.disbursedDate?.toISOString() ?? null,
    emiStartDate: result.emiStartDate?.toISOString() ?? null,
    emiEndDate: result.emiEndDate?.toISOString() ?? null
  };
};

export const updateClientLogin = async (
  id: string,
  input: {
    clientName?: string | null | undefined;
    bankLocation?: string | null | undefined;
    loseNo?: string | null | undefined;
    loginDate?: string | null | undefined;
    loginAmount?: number | null | undefined;
    disbAmount?: number | null | undefined;
    roi?: number | null | undefined;
    tenure?: number | null | undefined;
    disbursedDate?: string | null | undefined;
    smName?: string | null | undefined;
    insuranceAmount?: number | null | undefined;
    insuranceName?: string | null | undefined;
    emiStartDate?: string | null | undefined;
    emiEndDate?: string | null | undefined;
    status?: string | null | undefined;
    rejectRemark?: string | null | undefined;
    remarks?: string | null | undefined;
  },
  userId?: string,
  userName?: string
): Promise<ClientLoginWithRelations> => {
  // Get current record
  const current = await prisma.clientLogin.findUnique({ where: { id } });
  if (!current) {
    throw new Error('Client login record not found');
  }
  
  // Validate status transitions
  if (input.status && current.status && input.status !== current.status) {
    const validTransitions: Record<string, string[]> = {
      PENDING: ['APPROVED', 'REJECTED', 'DISBURSED', 'CLIENT_REJECTED'],
      APPROVED: ['DISBURSED', 'CLIENT_REJECTED'],
      REJECTED: [],
      CLIENT_REJECTED: [],
      DISBURSED: [],
    };

    const allowed = validTransitions[current.status] || [];
    if (!allowed.includes(input.status)) {
      throw new Error(`Invalid status transition from ${current.status} to ${input.status}`);
    }
  }
  
  const data: any = {};
  
  // Only include fields that are actually provided and not null
  if (input.clientName !== undefined && input.clientName !== null) data.clientName = input.clientName;
  if (input.bankLocation !== undefined && input.bankLocation !== null) data.bankLocation = input.bankLocation;
  if (input.loseNo !== undefined && input.loseNo !== null) data.loseNo = input.loseNo;
  if (input.loginDate !== undefined && input.loginDate !== null) {
    data.loginDate = parseClientLoginDate(input.loginDate);
  }
  if (input.loginAmount !== undefined && input.loginAmount !== null) data.loginAmount = input.loginAmount;
  if (input.disbAmount !== undefined && input.disbAmount !== null) data.disbAmount = input.disbAmount;
  if (input.roi !== undefined && input.roi !== null) data.roi = input.roi;
  if (input.tenure !== undefined && input.tenure !== null) data.tenure = input.tenure;
  if (input.disbursedDate !== undefined && input.disbursedDate !== null) {
    data.disbursedDate = parseClientLoginDate(input.disbursedDate);
  }
  if (input.smName !== undefined && input.smName !== null) data.smName = input.smName;
  if (input.insuranceAmount !== undefined && input.insuranceAmount !== null) data.insuranceAmount = input.insuranceAmount;
  if (input.insuranceName !== undefined && input.insuranceName !== null) data.insuranceName = input.insuranceName;
  if (input.emiStartDate !== undefined && input.emiStartDate !== null) {
    data.emiStartDate = parseClientLoginDate(input.emiStartDate);
  }
  if (input.emiEndDate !== undefined && input.emiEndDate !== null) {
    data.emiEndDate = parseClientLoginDate(input.emiEndDate);
  }
  if (input.status !== undefined && input.status !== null) data.status = input.status;
  if (input.rejectRemark !== undefined && input.rejectRemark !== null) data.rejectRemark = input.rejectRemark;
  if (input.remarks !== undefined && input.remarks !== null) data.remarks = input.remarks;
  
  if (userId && userName) {
    data.updatedById = userId;
    data.updatedByName = userName;
  }
  
  const result = await prisma.clientLogin.update({
    where: { id },
    data,
    include: {
      loanType: { select: { id: true, name: true } },
      partnerBank: { select: { id: true, name: true } },
      sm: { select: { id: true, name: true } },
      lead: { select: { id: true, firstName: true, lastName: true } }
    }
  });

  // Convert Date objects to ISO strings
  return {
    ...result,
    loginDate: result.loginDate?.toISOString() ?? null,
    disbursedDate: result.disbursedDate?.toISOString() ?? null,
    emiStartDate: result.emiStartDate?.toISOString() ?? null,
    emiEndDate: result.emiEndDate?.toISOString() ?? null
  };
};

export const deleteClientLogin = async (id: string): Promise<void> => {
  const existing = await prisma.clientLogin.findUnique({
    where: { id },
    select: { id: true, status: true },
  });
  if (!existing) {
    throw new Error('Client login record not found');
  }
  if (existing.status === 'DISBURSED') {
    throw new Error('Cannot delete a DISBURSED client login');
  }
  await prisma.clientLogin.delete({ where: { id } });
};

export const addClientLoginDocuments = async (
  clientLoginId: string,
  docs: {
    title: string;
    filePath: string;
    mimeType?: string | null;
    size?: number | null;
    uploadedById?: string | null;
  }[],
) => {
  if (!docs.length) {
    return [] as { [key: string]: unknown }[];
  }

  // Use `as any` for the clientLoginDocument delegate until Prisma client is regenerated
  const clientLoginDocument = (prisma as any).clientLoginDocument;
  console.log('[addClientLoginDocuments] Called with', {
    clientLoginId,
    docsCount: docs.length,
    docsPreview: docs.map((d, i) => ({ index: i, title: d.title, filePath: d.filePath, size: d.size })),
  });

  try {
    const created = await Promise.all(
      docs.map(async (doc, index): Promise<any> => {
        const payload: any = {
          clientLogin: { connect: { id: clientLoginId } },
          title: doc.title,
          filePath: doc.filePath,
          mimeType: doc.mimeType ?? null,
          size: doc.size ?? null,
        };

        // Use relation-based connect for uploadedBy to match Prisma client expectations
        if (doc.uploadedById) {
          payload.uploadedBy = { connect: { id: doc.uploadedById } };
        }

        console.log('[addClientLoginDocuments] Creating document', { index, payload });

        const createdDoc = await clientLoginDocument.create({ data: payload });

        console.log('[addClientLoginDocuments] Created document', {
          index,
          id: createdDoc.id,
          clientLoginId: createdDoc.clientLoginId,
          filePath: createdDoc.filePath,
        });

        return createdDoc;
      }),
    );

    return created.map((doc: any) => ({
      ...doc,
      createdAt: doc.createdAt.toISOString(),
    }));
  } catch (error: any) {
    console.error('[addClientLoginDocuments] Error while creating documents', {
      message: error?.message,
      code: error?.code,
      meta: error?.meta,
    });
    throw error;
  }
};

export const getClientLoginDocuments = async (clientLoginId: string) => {
  const clientLoginDocument = (prisma as any).clientLoginDocument;

  const docs: any[] = await clientLoginDocument.findMany({
    where: { clientLoginId },
    orderBy: { createdAt: 'asc' },
  });

  return docs.map((doc: any) => ({
    ...doc,
    createdAt: doc.createdAt.toISOString(),
  }));
};

export const getConvertedLeads = async (params?: {
  page?: number;
  pageSize?: number;
  search?: string;
}): Promise<{ items: any[]; pagination?: any }> => {
  // If no pagination params, return all (for backward compatibility)
  if (!params || (!params.page && !params.pageSize)) {
    const rawLeads = await prisma.lead.findMany({
      where: { status: 'CONVERTED', isDeleted: false },
      include: {
        clientLogins: true,
        convertedBy: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        events: {
          where: { eventType: 'CONVERSION' },
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: { note: true }
        }
      },
      orderBy: { convertedAt: 'desc' }
    });
    const items = rawLeads.map((lead: any) => ({
      ...lead,
      // Prefer latest CONVERSION event note; fall back to metadata.conversionRemark
      note: lead.events?.[0]?.note ?? lead.metadata?.conversionRemark ?? null,
    }));
    return { items };
  }

  // Pagination logic
  const page = params.page || 1;
  const pageSize = params.pageSize || 20;
  const search = params.search || '';
  const skip = (page - 1) * pageSize;

  // Build where clause
  let whereClause: any;
  
  if (search && search.trim()) {
    // When searching, combine status filter with OR search conditions
    whereClause = {
      status: 'CONVERTED',
      isDeleted: false,
      OR: [
        { firstName: { contains: search } },
        { lastName: { contains: search } },
        { phone: { contains: search } },
        { email: { contains: search } },
      ]
    };
  } else {
    // When not searching, just filter by status
    whereClause = {
      status: 'CONVERTED',
      isDeleted: false,
    };
  }

  // Get total count
  const totalCount = await prisma.lead.count({ where: whereClause });

  // Fetch leads with pagination
  const rawLeads = await prisma.lead.findMany({
    where: whereClause,
    include: {
      clientLogins: true,
      convertedBy: {
        select: {
          id: true,
          name: true,
          email: true
        }
      },
      events: {
        where: { eventType: 'CONVERSION' },
        orderBy: { createdAt: 'desc' },
        take: 1,
        select: { note: true }
      }
    },
    orderBy: { convertedAt: 'desc' },
    skip,
    take: pageSize,
  });

  const items = rawLeads.map((lead: any) => ({
    ...lead,
    // Prefer latest CONVERSION event note; fall back to metadata.conversionRemark
    note: lead.events?.[0]?.note ?? lead.metadata?.conversionRemark ?? null,
  }));

  return {
    items,
    pagination: {
      page,
      pageSize,
      totalCount,
      totalPages: Math.ceil(totalCount / pageSize),
    }
  };
};
