export type EvidenceTipo = "foto" | "video" | "documento";

export type EvidenceEtapa =
  | "acta_vecindad"
  | "antes"
  | "durante"
  | "despues"
  | "general";

export type EvidencePeriod = "all" | "day" | "week" | "month";

export interface EvidenceItem {
  id: number;
  companyId: number;
  workOrderId: number;
  uploadedBy: number;
  uploaderName: string;
  uploaderRole?: string;
  url: string;
  publicId: string;
  tipo: EvidenceTipo;
  etapa: EvidenceEtapa;
  comentario: string | null;
  evidenceDate: string;
  fileName: string | null;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
}

export interface EvidenceSummary {
  total: number;
  byEtapa: Record<EvidenceEtapa, number>;
  byDay: Array<{ date: string; count: number }>;
  byWeek: Array<{ week: string; count: number }>;
  byMonth: Array<{ month: string; count: number }>;
}

export interface EvidencesResponse {
  evidences: EvidenceItem[];
  evidenceSummary: EvidenceSummary;
}
