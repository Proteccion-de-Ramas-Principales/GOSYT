
import { Iplan } from "./plan";

export interface Isubscription {
  id: number;
  companyId: number;
  planId: number;
  plan: Iplan;
  status: 'trial' | 'active' | 'expired' | 'canceled';
  expiresAt: string;
}

