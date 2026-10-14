// src/modules/client-logins/mobile/clientLoginsMobile.service.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface PaginationParams {
  page?: number;
  pageSize?: number;
  search?: string;
}

export interface ConvertedLeadWithLogin {
  id: string;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  status: string;
  convertedAt: string | null;
  convertedBy: {
    id: string;
    name: string | null;
  } | null;
  hasClientLogin: boolean;
  clientLogin?: {
    id: string;
    clientName: string;
    status: string;
    loginAmount: number | null;
    loginDate: string | null;
  } | null;
}

/**
 * Get converted leads with pagination and search
 * Separates leads with and without client logins
 */
export const getConvertedLeadsForMobile = async (params: PaginationParams) => {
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
      OR: [
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search } },
        { email: { contains: search, mode: 'insensitive' } },
      ]
    };
  } else {
    // When not searching, just filter by status
    whereClause = {
      status: 'CONVERTED',
    };
  }

  // Get total count
  const totalCount = await prisma.lead.count({ where: whereClause });

  // Fetch leads with pagination
  const leads = await prisma.lead.findMany({
    where: whereClause,
    include: {
      convertedBy: {
        select: {
          id: true,
          name: true,
        },
      },
      clientLogins: {
        select: {
          id: true,
          clientName: true,
          status: true,
          loginAmount: true,
          loginDate: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
        take: 1, // Only get the most recent client login
      },
    },
    orderBy: {
      convertedAt: 'desc',
    },
    skip,
    take: pageSize,
  });

  // Transform and separate leads
  const leadsWithLogin: ConvertedLeadWithLogin[] = [];
  const leadsWithoutLogin: ConvertedLeadWithLogin[] = [];

  leads.forEach((lead: any) => {
    const hasClientLogin = lead.clientLogins && lead.clientLogins.length > 0;
    const firstClientLogin = lead.clientLogins?.[0];
    const transformedLead: ConvertedLeadWithLogin = {
      id: lead.id,
      firstName: lead.firstName,
      lastName: lead.lastName,
      phone: lead.phone,
      email: lead.email,
      address: lead.address,
      city: lead.city,
      state: lead.state,
      status: lead.status,
      convertedAt: lead.convertedAt?.toISOString() ?? null,
      convertedBy: lead.convertedBy,
      hasClientLogin,
      clientLogin: hasClientLogin && firstClientLogin
        ? {
            id: firstClientLogin.id,
            clientName: firstClientLogin.clientName,
            status: firstClientLogin.status,
            loginAmount: firstClientLogin.loginAmount,
            loginDate: firstClientLogin.loginDate?.toISOString() ?? null,
          }
        : null,
    };

    if (hasClientLogin) {
      leadsWithLogin.push(transformedLead);
    } else {
      leadsWithoutLogin.push(transformedLead);
    }
  });

  return {
    withClientLogin: {
      items: leadsWithLogin,
      total: leadsWithLogin.length,
    },
    withoutClientLogin: {
      items: leadsWithoutLogin,
      total: leadsWithoutLogin.length,
    },
    pagination: {
      page,
      pageSize,
      totalCount,
      totalPages: Math.ceil(totalCount / pageSize),
    },
  };
};

/**
 * Get client login statistics for mobile
 */
export const getClientLoginStats = async () => {
  const [total, pending, approved, disbursed, rejected] = await Promise.all([
    prisma.clientLogin.count(),
    prisma.clientLogin.count({ where: { status: 'PENDING' } }),
    prisma.clientLogin.count({ where: { status: 'APPROVED' } }),
    prisma.clientLogin.count({ where: { status: 'DISBURSED' } }),
    prisma.clientLogin.count({ where: { status: 'REJECTED' } }),
  ]);

  return {
    total,
    pending,
    approved,
    disbursed,
    rejected,
  };
};

/**
 * Get client logins with pagination and search for mobile
 */
export const getClientLoginsForMobile = async (params: PaginationParams) => {
  const page = params.page || 1;
  const pageSize = params.pageSize || 20;
  const search = params.search || '';
  const skip = (page - 1) * pageSize;

  // Build where clause
  const whereClause: any = {};

  // Add search conditions
  if (search) {
    whereClause.OR = [
      { clientName: { contains: search, mode: 'insensitive' } },
      { bankLocation: { contains: search, mode: 'insensitive' } },
      { loseNo: { contains: search } },
    ];
  }

  // Get total count
  const totalCount = await prisma.clientLogin.count({ where: whereClause });

  // Fetch client logins with pagination
  const clientLogins = await prisma.clientLogin.findMany({
    where: whereClause,
    include: {
      loanType: {
        select: {
          id: true,
          name: true,
        },
      },
      partnerBank: {
        select: {
          id: true,
          name: true,
        },
      },
      lead: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          phone: true,
          email: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
    skip,
    take: pageSize,
  });

  // Transform data
  const transformedLogins = clientLogins.map((login: any) => ({
    id: login.id,
    leadId: login.leadId,
    clientName: login.clientName,
    loanTypeId: login.loanTypeId,
    loanType: login.loanType,
    partnerBankId: login.partnerBankId,
    partnerBank: login.partnerBank,
    bankLocation: login.bankLocation,
    loseNo: login.loseNo,
    loginDate: login.loginDate?.toISOString() ?? null,
    loginAmount: login.loginAmount,
    disbAmount: login.disbAmount,
    roi: login.roi,
    tenure: login.tenure,
    disbursedDate: login.disbursedDate?.toISOString() ?? null,
    status: login.status,
    rejectRemark: login.rejectRemark,
    createdByName: login.createdByName,
    createdAt: login.createdAt.toISOString(),
    lead: login.lead,
  }));

  return {
    items: transformedLogins,
    pagination: {
      page,
      pageSize,
      totalCount,
      totalPages: Math.ceil(totalCount / pageSize),
    },
  };
};

/**
 * Update client login (limited fields for supervisors)
 */
export const updateClientLoginForMobile = async (
  id: string,
  input: {
    roi?: number | null | undefined;
    status?: string | null | undefined;
    rejectRemark?: string | null | undefined;
  },
  userId: string,
  userName: string
) => {
  const data: any = {};

  // Only allow specific fields
  if (input.roi !== undefined) data.roi = input.roi;
  if (input.status !== undefined) data.status = input.status;
  if (input.rejectRemark !== undefined) data.rejectRemark = input.rejectRemark;

  // Add update tracking
  data.updatedById = userId;
  data.updatedByName = userName;

  const result = await prisma.clientLogin.update({
    where: { id },
    data,
    include: {
      loanType: { select: { id: true, name: true } },
      partnerBank: { select: { id: true, name: true } },
      lead: { select: { id: true, firstName: true, lastName: true, phone: true } },
    },
  });

  return {
    ...result,
    loginDate: result.loginDate?.toISOString() ?? null,
    disbursedDate: result.disbursedDate?.toISOString() ?? null,
    emiStartDate: result.emiStartDate?.toISOString() ?? null,
    emiEndDate: result.emiEndDate?.toISOString() ?? null,
  };
};
