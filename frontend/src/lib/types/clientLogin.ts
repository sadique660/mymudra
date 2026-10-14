export interface ClientLogin {
  id: string;
  leadId: string;
  clientName: string;
  createdById: string;
  createdByName: string;
  updatedById?: string | null;
  updatedByName?: string | null;
  loanTypeId: string | null;
  partnerBankId: string | null;
  smId: string | null;
  bankLocation: string | null;
  loginAmount: number | null;
  disbAmount: number | null;
  status: string;
  loanType?: {
    id: string;
    name: string;
  } | null;
  partnerBank?: {
    id: string;
    name: string;
  } | null;
  sm?: {
    id: string;
    name: string;
  } | null;
  lead?: {
    id: string;
    firstName?: string | null;
    lastName?: string | null;
    phone?: string | null;
    email?: string | null;
    address?: string | null;
    city?: string | null;
    state?: string | null;
  } | null;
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
  convertedByName?: string | null;
  convertedById?: string | null;
  documents?: ClientLoginDocument[];
}

export interface ClientLoginDocument {
  id: string;
  clientLoginId: string;
  title: string;
  filePath: string;
  mimeType?: string | null;
  size?: number | null;
  uploadedById?: string | null;
  createdAt: string;
}

export interface ConvertedLead {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
    email: string | null;
    status: string;
    address: string | null;
    city: string | null;
    state: string | null;
    sourceName: string | null;
    sourceType: string | null;
    note?: string | null;
    createdAt: string;
    updatedAt: string;
    convertedById: string;
    convertedBy?: {
        id: string;
        name: string;
        email: string;
    };
    clientLogins?: Array<{ id: string }>;
}

export interface CreateClientLoginInput {
  leadId: string;
  clientName: string;
  bankLocation: string;
  loseNo?: string;
  loginDate: string;
  loginAmount?: number;
  disbAmount?: number;
  roi?: number;
  tenure?: number;
  disbursedDate?: string;
  smName?: string;
  insuranceAmount?: number;
  insuranceName?: string;
  customerDocuments?: string[];
  emiStartDate?: string;
  emiEndDate?: string;
  rejectRemark?: string;
}

export interface UpdateClientLoginInput {
  clientName?: string | null;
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
  status?: 'PENDING' | 'APPROVED' | 'REJECTED' | 'DISBURSED' | 'CLIENT_REJECTED' | null;
  rejectRemark?: string | null;
  remarks?: string | null;
}
