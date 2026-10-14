export interface PartnerBank {
    id: string;
    name: string;
    description?: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    _count?: {
        clientLogins: number;
    };
}

export interface CreatePartnerBankInput {
    name: string;
    description?: string;
}

export interface UpdatePartnerBankInput extends Partial<CreatePartnerBankInput> {
    isActive?: boolean;
}
