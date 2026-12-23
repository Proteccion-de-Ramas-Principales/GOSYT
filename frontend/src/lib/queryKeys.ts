// Fábrica central de queryKeys para TanStack Query.
// Regla: ninguna página/hook escribe arrays literales sueltos.
// Cada feature expone su scope y compone la key con el usuario,
// así el caché nunca mezcla datos entre roles/empresas.

export interface LeadsKeyParams {
    userId?: number | string;
    role?: string;
}

export interface WorkOrdersKeyParams {
    userId?: number | string;
    companyId?: number | string;
    role?: string;
}

export const leadsKeys = {
    all: ['leads'] as const,
    list: (params: LeadsKeyParams) =>
        [...leadsKeys.all, params.userId, params.role] as const,
};

export const workOrdersKeys = {
    all: ['work-orders'] as const,
    list: (params: WorkOrdersKeyParams) =>
        [...workOrdersKeys.all, params.userId, params.companyId, params.role] as const,
};

export const chatKeys = {
    all: ['chat'] as const,
    order: (orderId: number) => [...chatKeys.all, 'order', orderId] as const,
}

export const employeesKeys = {
    all: ['employees'] as const,
    list: (params: { companyId?: number | string; role?: string }) =>
        [...employeesKeys.all, params.companyId, params.role] as const,
}

export const superAdminKeys = {
    all: ['superadmin'] as const,
    metrics: () => [...superAdminKeys.all, 'metrics'] as const,
    companies: (params: { search?: string; status?: string; page?: number }) =>
        [...superAdminKeys.all, 'companies', params.search || '', params.status || 'all', params.page || 1] as const,
    companyDetail: (companyId: number | null) =>
        [...superAdminKeys.all, 'company-detail', companyId] as const,
    feedback: (params?: { status?: string; category?: string }) =>
        [...superAdminKeys.all, 'feedback', params?.status || 'all', params?.category || 'all'] as const,
};

export const feedbackKeys = {
    all: ['feedback'] as const,
    mine: () => [...feedbackKeys.all, 'mine'] as const,
};

export const evidenceKeys = {
    all: ['evidences'] as const,
    orderBase: (orderId: number) => [...evidenceKeys.all, orderId] as const,
    order: (orderId: number, period = 'all', etapa = 'all') =>
        [...evidenceKeys.all, orderId, period, etapa] as const,
};
