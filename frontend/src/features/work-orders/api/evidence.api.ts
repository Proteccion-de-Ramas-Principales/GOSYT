import { request } from "@/services/http/request";
import type {
  EvidenceEtapa,
  EvidenceItem,
  EvidencePeriod,
  EvidencesResponse,
} from "../types/evidence.types";

export async function getOrderEvidencesApi(params: {
  orderId: number;
  period?: EvidencePeriod;
  etapa?: EvidenceEtapa | "all";
}): Promise<EvidencesResponse> {
  const search = new URLSearchParams();
  if (params.period && params.period !== "all") {
    search.set("period", params.period);
  }
  if (params.etapa && params.etapa !== "all") {
    search.set("etapa", params.etapa);
  }

  const query = search.toString();
  const endpoint = query
    ? `orders/${params.orderId}/evidences?${query}`
    : `orders/${params.orderId}/evidences`;

  const res = await request(endpoint, undefined, { method: "GET" });
  if (!res?.success) {
    throw new Error(res?.message || "No se pudieron cargar las evidencias.");
  }

  return {
    evidences: Array.isArray(res?.data?.evidences) ? res.data.evidences : [],
    evidenceSummary: res?.data?.evidenceSummary || {
      total: 0,
      byEtapa: {
        acta_vecindad: 0,
        antes: 0,
        durante: 0,
        despues: 0,
        general: 0,
      },
      byDay: [],
      byWeek: [],
      byMonth: [],
    },
  };
}

export async function uploadOrderEvidencesApi(params: {
  orderId: number;
  files: File[];
  etapa: EvidenceEtapa;
  comentario?: string;
  evidenceDate?: string;
}): Promise<{ message: string; evidences: EvidenceItem[] }> {
  const formData = new FormData();
  for (const file of params.files) {
    formData.append("files", file);
  }
  formData.append("etapa", params.etapa);
  if (params.comentario?.trim()) {
    formData.append("comentario", params.comentario.trim());
  }
  if (params.evidenceDate) {
    formData.append("evidenceDate", params.evidenceDate);
  }

  const res = await request(`orders/${params.orderId}/evidences`, formData, {
    method: "POST",
  });

  if (!res?.success) {
    throw new Error(res?.message || "No se pudieron subir las evidencias.");
  }

  return {
    message: (res?.message as string) || "Evidencias subidas correctamente.",
    evidences: Array.isArray(res?.data?.evidences) ? res.data.evidences : [],
  };
}

export async function deleteOrderEvidenceApi(params: {
  orderId: number;
  evidenceId: number;
}): Promise<{ message: string }> {
  const res = await request(
    `orders/${params.orderId}/evidences/${params.evidenceId}`,
    undefined,
    { method: "DELETE" }
  );

  if (!res?.success) {
    throw new Error(res?.message || "No se pudo eliminar la evidencia.");
  }

  return {
    message: (res?.message as string) || "Evidencia eliminada correctamente.",
  };
}
