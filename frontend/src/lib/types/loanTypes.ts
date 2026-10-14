export interface LoanType {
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

export interface CreateLoanTypeInput {
    name: string;
    description?: string;
}

export interface UpdateLoanTypeInput extends Partial<CreateLoanTypeInput> {
    isActive?: boolean;
}
