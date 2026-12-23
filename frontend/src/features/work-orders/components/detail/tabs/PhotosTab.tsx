import { useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Calendar,
  Camera,
  Columns2,
  ExternalLink,
  FileText,
  Folder,
  LayoutGrid,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import Swal from "sweetalert2";
import { useAuth } from "@/contexts/AuthContexts";
import type { WorkOrder } from "@/features/work-orders/types/workOrder.types";
import type {
  EvidenceEtapa,
  EvidenceItem,
  EvidencePeriod,
} from "@/features/work-orders/types/evidence.types";
import {
  useDeleteEvidenceMutation,
  useOrderEvidencesQuery,
  useUploadEvidencesMutation,
} from "@/features/work-orders/hooks/TanStack-Query/useOrderEvidences";
import { useSocketEvidences } from "@/features/work-orders/hooks/WebSockets/useSocketEvidences";

interface PhotosTabProps {
  order: WorkOrder;
}

const ETAPA_OPTIONS: Array<{ value: EvidenceEtapa; label: string; badge: string }> = [
  { value: "acta_vecindad", label: "Acta de vecindad", badge: "bg-purple-100 text-purple-800" },
  { value: "antes", label: "Antes", badge: "bg-amber-100 text-amber-800" },
  { value: "durante", label: "Durante (avance)", badge: "bg-sky-100 text-sky-800" },
  { value: "despues", label: "Después", badge: "bg-emerald-100 text-emerald-800" },
  { value: "general", label: "General", badge: "bg-slate-100 text-slate-700" },
];

const ETAPA_META: Record<EvidenceEtapa, { label: string; badge: string }> =
  Object.fromEntries(ETAPA_OPTIONS.map((o) => [o.value, { label: o.label, badge: o.badge }])) as Record<
    EvidenceEtapa,
    { label: string; badge: string }
  >;

const PERIOD_OPTIONS: Array<{ value: EvidencePeriod; label: string }> = [
  { value: "all", label: "Todo" },
  { value: "day", label: "Hoy (Día)" },
  { value: "week", label: "Semanal" },
  { value: "month", label: "Mensual" },
];

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function getIsoWeekKey(dateStr: string): string {
  const d = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return dateStr;
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}

export default function PhotosTab({ order }: PhotosTabProps) {
  const { user } = useAuth();
  useSocketEvidences(order.id);

  const [period, setPeriod] = useState<EvidencePeriod>("all");
  const [etapaFilter, setEtapaFilter] = useState<EvidenceEtapa | "all">("all");
  const [viewMode, setViewMode] = useState<"explorer" | "gallery">("explorer");
  const [explorerGroupBy, setExplorerGroupBy] = useState<"etapa" | "date">("etapa");
  const [activeFolder, setActiveFolder] = useState<string | null>(null);
  const [advanceGroupBy, setAdvanceGroupBy] = useState<"day" | "week" | "month">("day");
  const [activeSubFolder, setActiveSubFolder] = useState<string | null>(null);
  const [showCompare, setShowCompare] = useState(false);
  const [lightboxItem, setLightboxItem] = useState<EvidenceItem | null>(null);

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploadEtapa, setUploadEtapa] = useState<EvidenceEtapa>("durante");
  const [comentario, setComentario] = useState("");
  const [evidenceDate, setEvidenceDate] = useState(getTodayIso());
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data, isPending, isError, error } = useOrderEvidencesQuery(
    order.id,
    period,
    etapaFilter
  );
  const uploadMutation = useUploadEvidencesMutation(order.id);
  const deleteMutation = useDeleteEvidenceMutation(order.id);

  const evidences = useMemo(() => data?.evidences ?? [], [data?.evidences]);
  const summary = data?.evidenceSummary;

  const isManager = user?.role === "owner" || user?.role === "jefe" || user?.role === "supervisor";

  const canDeleteItem = (item: EvidenceItem) =>
    Boolean(isManager || (user?.id && Number(item.uploadedBy) === Number(user.id)));

  const groupedByDate = useMemo(() => {
    const groups: Record<string, EvidenceItem[]> = {};
    for (const item of evidences) {
      const key = String(item.evidenceDate || item.createdAt).slice(0, 10);
      if (!groups[key]) groups[key] = [];
      groups[key].push(item);
    }
    return Object.entries(groups).sort(([a], [b]) => b.localeCompare(a));
  }, [evidences]);

  const beforePhotos = useMemo(
    () => evidences.filter((e) => e.etapa === "antes" && e.tipo === "foto"),
    [evidences]
  );
  const afterPhotos = useMemo(
    () => evidences.filter((e) => e.etapa === "despues" && e.tipo === "foto"),
    [evidences]
  );

  const explorerFolders = useMemo(() => {
    if (explorerGroupBy === "date") {
      return groupedByDate.map(([dateKey, items]) => ({
        key: dateKey,
        label: dateKey,
        badge: "bg-slate-100 text-slate-700",
        items,
      }));
    }

    return ETAPA_OPTIONS.map((opt) => ({
      key: opt.value,
      label: opt.label,
      badge: opt.badge,
      items: evidences.filter((e) => e.etapa === opt.value),
    })).filter((folder) => folder.items.length > 0);
  }, [explorerGroupBy, groupedByDate, evidences]);

  const currentFolder = useMemo(
    () => explorerFolders.find((f) => f.key === activeFolder) ?? null,
    [explorerFolders, activeFolder]
  );

  const advanceSubFolders = useMemo(() => {
    if (!currentFolder || currentFolder.key !== "durante") return [];
    const map: Record<string, EvidenceItem[]> = {};

    for (const item of currentFolder.items) {
      const dateStr = String(item.evidenceDate || item.createdAt).slice(0, 10);
      const key =
        advanceGroupBy === "day"
          ? dateStr
          : advanceGroupBy === "week"
            ? `Semana ${getIsoWeekKey(dateStr)}`
            : dateStr.slice(0, 7);
      if (!map[key]) map[key] = [];
      map[key].push(item);
    }

    return Object.entries(map)
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([key, items]) => ({ key, label: key, items }));
  }, [currentFolder, advanceGroupBy]);

  const currentSubFolder = useMemo(
    () => advanceSubFolders.find((sf) => sf.key === activeSubFolder) ?? null,
    [advanceSubFolders, activeSubFolder]
  );

  const handleFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = Array.from(e.target.files || []).slice(0, 5);
    setSelectedFiles(list);
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedFiles.length === 0) return;

    await uploadMutation.mutateAsync({
      files: selectedFiles,
      etapa: uploadEtapa,
      comentario: comentario.trim() || undefined,
      evidenceDate,
    });

    setSelectedFiles([]);
    setComentario("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDelete = async (item: EvidenceItem) => {
    const res = await Swal.fire({
      icon: "warning",
      title: "Eliminar evidencia",
      text: `¿Eliminar ${item.fileName || "esta evidencia"}?`,
      showCancelButton: true,
      confirmButtonText: "Eliminar",
      cancelButtonText: "Cancelar",
    });
    if (!res.isConfirmed) return;
    await deleteMutation.mutateAsync(item.id);
  };

  const renderEvidenceCard = (item: EvidenceItem) => {
    const meta = ETAPA_META[item.etapa] || ETAPA_META.general;
    const isPdf = item.tipo === "documento" || item.mimeType === "application/pdf";

    return (
      <div
        key={item.id}
        className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-2xs flex flex-col justify-between"
      >
        {isPdf ? (
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center justify-center gap-2 bg-slate-50 p-6 text-slate-700 hover:bg-slate-100 transition"
          >
            <FileText className="w-8 h-8 text-rose-600" />
            <span className="text-xs font-semibold text-center line-clamp-1">
              {item.fileName || "Documento PDF"}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] text-brand font-semibold">
              Abrir PDF <ExternalLink className="w-3 h-3" />
            </span>
          </a>
        ) : (
          <button
            type="button"
            onClick={() => setLightboxItem(item)}
            className="block w-full bg-slate-100 cursor-pointer"
          >
            <img
              src={item.url}
              alt={item.comentario || item.fileName || "Evidencia"}
              className="h-40 w-full object-cover hover:opacity-95 transition"
            />
          </button>
        )}

        <div className="p-3 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${meta.badge}`}
            >
              {meta.label}
            </span>
            {canDeleteItem(item) && (
              <button
                type="button"
                onClick={() => handleDelete(item)}
                disabled={deleteMutation.isPending}
                aria-label={`Eliminar evidencia ${item.fileName || item.id}`}
                className="text-slate-400 hover:text-red-600 transition cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {item.comentario && (
            <p className="text-xs text-slate-700 line-clamp-2">{item.comentario}</p>
          )}
          <p className="text-[10px] text-slate-400">
            {item.evidenceDate} · Por {item.uploaderName}
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Formulario de subida */}
      <form
        onSubmit={handleUploadSubmit}
        className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 sm:p-4 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Camera className="w-4 h-4 text-brand" />
            <h4 className="text-xs sm:text-sm font-bold text-slate-800">
              Subir evidencias o actas ({order.numeroOrden})
            </h4>
          </div>
          <span className="text-[11px] text-slate-500">
            Máx. 5 archivos · JPG, PNG, WEBP o PDF (10 MB)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div>
            <label htmlFor="ev-etapa" className="block text-[11px] font-semibold text-slate-600 mb-1">
              Etapa / Tipo
            </label>
            <select
              id="ev-etapa"
              value={uploadEtapa}
              onChange={(e) => setUploadEtapa(e.target.value as EvidenceEtapa)}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-800 focus:border-brand focus:outline-none"
            >
              {ETAPA_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="ev-date" className="block text-[11px] font-semibold text-slate-600 mb-1">
              Fecha del registro
            </label>
            <input
              id="ev-date"
              type="date"
              value={evidenceDate}
              onChange={(e) => setEvidenceDate(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-800 focus:border-brand focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="ev-files" className="block text-[11px] font-semibold text-slate-600 mb-1">
              Fotos o PDFs *
            </label>
            <input
              ref={fileInputRef}
              id="ev-files"
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,application/pdf"
              onChange={handleFilesChange}
              className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-700 file:mr-2 file:rounded-md file:border-0 file:bg-brand/10 file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-brand"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            maxLength={500}
            value={comentario}
            onChange={(e) => setComentario(e.target.value)}
            placeholder="Nota del avance o acta (ej: Acta de vecindad firmada bloque B)..."
            className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-brand focus:outline-none"
          />
          <button
            type="submit"
            disabled={uploadMutation.isPending || selectedFiles.length === 0}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-light transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
          >
            <Upload className="w-3.5 h-3.5" />
            {uploadMutation.isPending
              ? "Subiendo..."
              : `Subir${selectedFiles.length > 0 ? ` (${selectedFiles.length})` : ""}`}
          </button>
        </div>

        {selectedFiles.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {selectedFiles.map((f) => (
              <span
                key={`${f.name}-${f.size}`}
                className="inline-flex items-center gap-1 rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-[11px] text-slate-700"
              >
                {f.name}
              </span>
            ))}
          </div>
        )}
      </form>

      {/* Filtros de Avance Temporal (Diario / Semanal / Mensual) y Etapa */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-slate-200 bg-white p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {PERIOD_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setPeriod(opt.value)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                period === opt.value
                  ? "bg-brand text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filtrar por etapa"
            value={etapaFilter}
            onChange={(e) => setEtapaFilter(e.target.value as EvidenceEtapa | "all")}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-brand focus:outline-none"
          >
            <option value="all">Todas las etapas</option>
            {ETAPA_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setViewMode(viewMode === "explorer" ? "gallery" : "explorer")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
          >
            {viewMode === "explorer" ? (
              <>
                <LayoutGrid className="w-3.5 h-3.5 text-brand" />
                Vista galería
              </>
            ) : (
              <>
                <Folder className="w-3.5 h-3.5 text-brand" />
                Explorador
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowCompare((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
              showCompare
                ? "border-brand bg-brand/10 text-brand"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Columns2 className="w-3.5 h-3.5" />
            Antes vs Después
          </button>
        </div>
      </div>

      {/* Resumen de avance */}
      {summary && summary.total > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center">
          <div className="rounded-lg border border-purple-200 bg-purple-50/70 p-2">
            <p className="text-[10px] font-semibold text-purple-700">Actas vecindad</p>
            <p className="text-sm font-bold text-purple-900">{summary.byEtapa.acta_vecindad}</p>
          </div>
          <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-2">
            <p className="text-[10px] font-semibold text-amber-700">Antes</p>
            <p className="text-sm font-bold text-amber-900">{summary.byEtapa.antes}</p>
          </div>
          <div className="rounded-lg border border-sky-200 bg-sky-50/70 p-2">
            <p className="text-[10px] font-semibold text-sky-700">Durante</p>
            <p className="text-sm font-bold text-sky-900">{summary.byEtapa.durante}</p>
          </div>
          <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-2">
            <p className="text-[10px] font-semibold text-emerald-700">Después</p>
            <p className="text-sm font-bold text-emerald-900">{summary.byEtapa.despues}</p>
          </div>
          <div className="col-span-2 sm:col-span-1 rounded-lg border border-slate-200 bg-slate-50 p-2">
            <p className="text-[10px] font-semibold text-slate-600">
              {period === "week"
                ? "Semanas activas"
                : period === "month"
                  ? "Meses activos"
                  : "Días con registro"}
            </p>
            <p className="text-sm font-bold text-slate-900">
              {period === "week"
                ? summary.byWeek.length
                : period === "month"
                  ? summary.byMonth.length
                  : summary.byDay.length}
            </p>
          </div>
        </div>
      )}

      {/* Comparador Antes vs Después */}
      {showCompare && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-brand/25 bg-brand/5 p-3.5">
          <div className="space-y-2">
            <h5 className="text-xs font-bold text-amber-800">Antes ({beforePhotos.length})</h5>
            {beforePhotos.length === 0 ? (
              <p className="text-xs text-slate-500">Sin fotos de etapa Antes.</p>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {beforePhotos.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setLightboxItem(item)}
                    className="overflow-hidden rounded-lg border border-amber-200 bg-white cursor-pointer"
                  >
                    <img
                      src={item.url}
                      alt={item.comentario || "Evidencia antes"}
                      className="h-28 w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <h5 className="text-xs font-bold text-emerald-800">Después ({afterPhotos.length})</h5>
            {afterPhotos.length === 0 ? (
              <p className="text-xs text-slate-500">Sin fotos de etapa Después.</p>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {afterPhotos.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setLightboxItem(item)}
                    className="overflow-hidden rounded-lg border border-emerald-200 bg-white cursor-pointer"
                  >
                    <img
                      src={item.url}
                      alt={item.comentario || "Evidencia después"}
                      className="h-28 w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Listado agrupado por día */}
      {isError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          {error instanceof Error ? error.message : "Error cargando evidencias."}
        </div>
      )}

      {isPending ? (
        <div className="h-28 animate-pulse rounded-xl bg-slate-100" />
      ) : evidences.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-500">
          No hay evidencias registradas para este filtro.
        </div>
      ) : viewMode === "explorer" ? (
        <div className="space-y-3">
          {/* Barra superior del explorador */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              {currentFolder ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveFolder(null);
                      setActiveSubFolder(null);
                    }}
                    className="inline-flex items-center gap-1 rounded-md bg-white border border-slate-200 px-2 py-1 text-[11px] font-semibold text-brand hover:bg-brand/5 cursor-pointer"
                  >
                    <ArrowLeft className="w-3 h-3" />
                    Carpetas
                  </button>
                  <span className="text-slate-400">/</span>
                  {currentSubFolder ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setActiveSubFolder(null)}
                        className="text-brand hover:underline cursor-pointer"
                      >
                        {currentFolder.label}
                      </button>
                      <span className="text-slate-400">/</span>
                      <span>
                        {currentSubFolder.label} ({currentSubFolder.items.length})
                      </span>
                    </>
                  ) : (
                    <span>
                      {currentFolder.label} ({currentFolder.items.length})
                    </span>
                  )}
                </>
              ) : (
                <span>Explorador de archivos ({explorerFolders.length} carpetas)</span>
              )}
            </div>

            {currentFolder?.key === "durante" && !currentSubFolder && (
              <div className="flex items-center gap-1 text-[11px]">
                {(
                  [
                    { key: "day", label: "Diarias" },
                    { key: "week", label: "Semanales" },
                    { key: "month", label: "Mensuales" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => {
                      setAdvanceGroupBy(tab.key);
                      setActiveSubFolder(null);
                    }}
                    className={`rounded-md px-2 py-1 font-semibold cursor-pointer ${
                      advanceGroupBy === tab.key
                        ? "bg-brand text-white"
                        : "bg-white text-slate-600 border border-slate-200"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}

            {!currentFolder && (
              <div className="flex items-center gap-1 text-[11px]">
                <button
                  type="button"
                  onClick={() => setExplorerGroupBy("etapa")}
                  className={`rounded-md px-2 py-1 font-semibold cursor-pointer ${
                    explorerGroupBy === "etapa"
                      ? "bg-brand text-white"
                      : "bg-white text-slate-600 border border-slate-200"
                  }`}
                >
                  Por etapa
                </button>
                <button
                  type="button"
                  onClick={() => setExplorerGroupBy("date")}
                  className={`rounded-md px-2 py-1 font-semibold cursor-pointer ${
                    explorerGroupBy === "date"
                      ? "bg-brand text-white"
                      : "bg-white text-slate-600 border border-slate-200"
                  }`}
                >
                  Por fecha
                </button>
              </div>
            )}
          </div>

          {!currentFolder ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {explorerFolders.map((folder) => {
                const latestDate = folder.items[0]?.evidenceDate || "";
                return (
                  <button
                    key={folder.key}
                    type="button"
                    onClick={() => {
                      setActiveFolder(folder.key);
                      setActiveSubFolder(null);
                    }}
                    className="group rounded-xl border border-slate-200 bg-white p-3.5 text-left hover:border-brand hover:shadow-xs transition cursor-pointer space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <Folder className="w-8 h-8 text-amber-500 group-hover:text-brand transition" />
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${folder.badge}`}
                      >
                        {folder.items.length}
                      </span>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800 truncate">
                        {folder.label}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {latestDate ? `Última: ${latestDate}` : "Carpeta"}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : currentFolder.key === "durante" && !currentSubFolder ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {advanceSubFolders.map((sub) => (
                <button
                  key={sub.key}
                  type="button"
                  onClick={() => setActiveSubFolder(sub.key)}
                  className="group rounded-xl border border-sky-200 bg-white p-3.5 text-left hover:border-brand hover:shadow-xs transition cursor-pointer space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <Folder className="w-8 h-8 text-sky-500 group-hover:text-brand transition" />
                    <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-sky-800">
                      {sub.items.length}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-800 truncate">{sub.label}</p>
                    <p className="text-[10px] text-slate-400">
                      {advanceGroupBy === "day"
                        ? "Carpeta diaria"
                        : advanceGroupBy === "week"
                          ? "Carpeta semanal"
                          : "Carpeta mensual"}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {(currentSubFolder ? currentSubFolder.items : currentFolder.items).map(
                renderEvidenceCard
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {groupedByDate.map(([dateKey, dayItems]) => (
            <div key={dateKey} className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                <Calendar className="w-3.5 h-3.5 text-brand" />
                <span>{dateKey}</span>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                  {dayItems.length}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {dayItems.map((item) => {
                  const meta = ETAPA_META[item.etapa] || ETAPA_META.general;
                  const isPdf = item.tipo === "documento" || item.mimeType === "application/pdf";

                  return (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-2xs flex flex-col justify-between"
                    >
                      {isPdf ? (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex flex-col items-center justify-center gap-2 bg-slate-50 p-6 text-slate-700 hover:bg-slate-100 transition"
                        >
                          <FileText className="w-8 h-8 text-rose-600" />
                          <span className="text-xs font-semibold text-center line-clamp-1">
                            {item.fileName || "Documento PDF"}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] text-brand font-semibold">
                            Abrir PDF <ExternalLink className="w-3 h-3" />
                          </span>
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setLightboxItem(item)}
                          className="block w-full bg-slate-100 cursor-pointer"
                        >
                          <img
                            src={item.url}
                            alt={item.comentario || item.fileName || "Evidencia"}
                            className="h-40 w-full object-cover hover:opacity-95 transition"
                          />
                        </button>
                      )}

                      <div className="p-3 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${meta.badge}`}
                          >
                            {meta.label}
                          </span>
                          {canDeleteItem(item) && (
                            <button
                              type="button"
                              onClick={() => handleDelete(item)}
                              disabled={deleteMutation.isPending}
                              aria-label={`Eliminar evidencia ${item.fileName || item.id}`}
                              className="text-slate-400 hover:text-red-600 transition cursor-pointer disabled:opacity-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        {item.comentario && (
                          <p className="text-xs text-slate-700 line-clamp-2">
                            {item.comentario}
                          </p>
                        )}
                        <p className="text-[10px] text-slate-400">
                          Por {item.uploaderName}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox para fotos */}
      {lightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Visor de evidencia"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="relative max-w-3xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              aria-label="Cerrar visor"
              className="absolute top-3 right-3 rounded-full bg-black/60 p-1.5 text-white hover:bg-black cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={lightboxItem.url}
              alt={lightboxItem.comentario || "Evidencia ampliada"}
              className="max-h-[75vh] w-full object-contain bg-slate-950"
            />
            <div className="p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <span className="font-bold text-slate-800">
                  {ETAPA_META[lightboxItem.etapa]?.label || "Evidencia"}
                </span>
                {lightboxItem.comentario && (
                  <p className="text-slate-600 mt-0.5">{lightboxItem.comentario}</p>
                )}
              </div>
              <span className="text-slate-400">
                {lightboxItem.evidenceDate} · {lightboxItem.uploaderName}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
