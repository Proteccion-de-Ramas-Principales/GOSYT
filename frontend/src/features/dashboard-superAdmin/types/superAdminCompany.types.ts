export type CompanyFilterStatus =
  | "all"
  | "trial"
  | "active"
  | "expired"
  | "canceled"
  | "suspended";

export interface SuperAdminPlanInfo {
  id: number;
  name: string;
  priceMonthly: number;
  maxUsers: number | null;
}

export interface SuperAdminSubscriptionInfo {
  id: number;
  status: string;
  expiresAt: string | null;
  plan: SuperAdminPlanInfo | null;
}

export interface SuperAdminCompanySummary {
  id: number;
  companyName: string;
  isActive: boolean;
  trialExpiresAt: string | null;
  createdAt: string;
  usersCount: number;
  ordersCount: number;
  subscription: SuperAdminSubscriptionInfo | null;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface SuperAdminCompanyDetail {
  company: {
    id: number;
    companyName: string;
    isActive: boolean;
    trialExpiresAt: string | null;
    createdAt: string;
  };
  owner: {
    id: number;
    firstName: string;
    firstLastName: string;
    email: string;
    isActive: boolean;
  } | null;
  subscription: SuperAdminSubscriptionInfo | null;
  usersSummary: {
    total: number;
    active: number;
    inactive: number;
    byRole: {
      owner: number;
      jefe: number;
      tecnico: number;
    };
  };
  users: Array<{
    id: number;
    firstName: string;
    firstLastName: string;
    email: string;
    role: string;
    isActive: boolean;
    createdAt: string;
  }>;
  ordersSummary: {
    total: number;
    byStatus: Record<string, number>;
  };
  recentPayments: Array<{
    id: number;
    amount: number;
    currency: string;
    status: string;
    paidAt: string | null;
    createdAt: string;
    planName: string | null;
  }>;
}

export type PlanName = "demo" | "basic" | "intermediate" | "advanced";
export type SubscriptionStatus = "trial" | "active" | "expired" | "canceled";

export interface UpdateManualSubscriptionPayload {
  planName?: PlanName;
  status?: SubscriptionStatus;
  extendDays?: number;
  expiresAt?: string | null;
  reason?: string;
}

export interface SuperAdminGlobalMetrics {
  totalCompanies: number;
  activeCompanies: number;
  suspendedCompanies: number;
  trialCompanies: number;
  paidActiveCompanies: number;
  expiredSubscriptions: number;
  estimatedMrrUsd: number;
  planDistribution: {
    demo: number;
    basic: number;
    intermediate: number;
    advanced: number;
  };
}

export interface DestroyCompanySummary {
  companyId: number;
  companyName: string;
  deletedOrders: number;
  deletedCloudAssets: number;
  warnings: string[];
}
