export interface SM {
    id: string;
    name: string;
    email?: string;
    phone?: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    _count?: {
        clientLogins: number;
    };
}

export interface CreateSMInput {
    name: string;
    email?: string;
    phone?: string;
}

export interface UpdateSMInput extends Partial<CreateSMInput> {
    isActive?: boolean;
}
