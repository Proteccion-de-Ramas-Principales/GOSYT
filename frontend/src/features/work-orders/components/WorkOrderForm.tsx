// ─────────────────────────────────────────────────────────
//  WorkOrderForm — Formulario de Creación de Orden
//
//  Permite al jefe/owner crear una orden con:
//    - Título y descripción (requeridos)
//    - Prioridad (selector)
//    - Fecha límite (opcional)
//    - Asignación de técnico desde la lista de empleados
//
//  Se usa dentro del Modal.tsx existente en common/
//  Estilos: exclusivamente tokens brand-* de GOSYT
// ─────────────────────────────────────────────────────────

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContexts';
import ImageWithFallback from '@/components/common/ImageWithFallback';
import type { CreateWorkOrderPayload, WorkOrderPriority } from '../types/workOrder.types';

interface WorkOrderFormProps {
  onSubmit: (payload: CreateWorkOrderPayload) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

export default function WorkOrderForm({
  onSubmit,
  onCancel,
  loading = false,
}: WorkOrderFormProps) {
  // Obtenemos la lista de employees del contexto global (ya cargada en AuthContext)
  const { employees } = useAuth();

  // Los técnicos disponibles para asignar
  const tecnicos = employees.filter((e) => e.role === 'tecnico');

  // ── Estado del formulario ─────────────────────────────
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [prioridad, setPrioridad] = useState<WorkOrderPriority>('media');
  const [fechaLimite, setFechaLimite] = useState('');
  const [tecnicoIds, setTecnicoIds] = useState<number[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // ── Toggle de selección de técnicos ────────────────────
  const toggleTecnico = (id: number) => {
    setTecnicoIds((prev) =>
      prev.includes(id) ? prev.filter((tid) => tid !== id) : [...prev, id]
    );
  };

  // ── Validaciones básicas ───────────────────────────────
  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!titulo.trim())       newErrors.titulo       = 'El título es requerido';
    if (!descripcion.trim())  newErrors.descripcion  = 'La descripción es requerida';
    if (titulo.length > 120)  newErrors.titulo       = 'Máximo 120 caracteres';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ── Enviar formulario ─────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    await onSubmit({
      titulo: titulo.trim(),
      descripcion: descripcion.trim(),
      prioridad,
      fechaLimite: fechaLimite || null,
      tecnicoIds,
    });
  };

  // ── Estilo compartido de inputs ───────────────────────
  const inputClass = `
    w-full px-3 py-2 text-sm rounded-xl
    bg-brand-bg border border-brand-border
    text-brand-text-muted placeholder:text-brand-text
    focus:outline-none focus:border-brand-light
    transition-colors
  `;

  const labelClass = 'text-xs font-semibold text-brand-text uppercase tracking-wide';
  const errorClass = 'text-xs text-brand-error mt-0.5';

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-brand-card rounded-2xl border border-brand-border p-5 flex flex-col gap-4 w-full max-w-lg"
    >
      <h2 className="text-base font-bold text-brand-text-muted">
        Nueva Orden de Trabajo
      </h2>

      {/* ── Título ──────────────────────────────────────── */}
      <div className="flex flex-col gap-1">
        <label className={labelClass}>Título *</label>
        <input
          type="text"
          className={inputClass}
          placeholder="Ej: Revisión eléctrica zona norte"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          maxLength={120}
        />
        {errors.titulo && <p className={errorClass}>{errors.titulo}</p>}
      </div>

      {/* ── Descripción ─────────────────────────────────── */}
      <div className="flex flex-col gap-1">
        <label className={labelClass}>Descripción *</label>
        <textarea
          className={`${inputClass} resize-none`}
          placeholder="Detalla el problema o trabajo a realizar..."
          rows={3}
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
        />
        {errors.descripcion && <p className={errorClass}>{errors.descripcion}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Prioridad */}
        <div className="flex flex-col gap-1">
          <label className={labelClass}>Prioridad</label>
          <select
            className={inputClass}
            value={prioridad}
            onChange={(e) => setPrioridad(e.target.value as WorkOrderPriority)}
          >
            <option value="baja">🟢 Baja</option>
            <option value="media">🟡 Media</option>
            <option value="alta">🔴 Alta</option>
          </select>
        </div>

        {/* Fecha Límite */}
        <div className="flex flex-col gap-1">
          <label className={labelClass}>Fecha límite (opcional)</label>
          <input
            type="date"
            className={inputClass}
            value={fechaLimite}
            onChange={(e) => setFechaLimite(e.target.value)}
            min={new Date().toISOString().split('T')[0]}
          />
        </div>
      </div>

      {/* ── Asignar técnicos (Checklist) ────────────────── */}
      <div className="flex flex-col gap-2">
        <label className={labelClass}>Asignar Técnicos ({tecnicoIds.length})</label>
        <div className="max-h-32 overflow-y-auto border border-brand-border rounded-xl bg-brand-bg/50 p-2 space-y-1 custom-scrollbar">
          {tecnicos.length > 0 ? (
            tecnicos.map((t) => (
              <label
                key={t.id}
                className={`
                  flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors
                  ${tecnicoIds.includes(t.id) ? 'bg-brand/10 border border-brand/20' : 'hover:bg-brand-bg border border-transparent'}
                `}
              >
                <input
                  type="checkbox"
                  className="w-4 h-4 accent-brand"
                  checked={tecnicoIds.includes(t.id)}
                  onChange={() => toggleTecnico(t.id)}
                />
                <div className="flex items-center gap-2">
                  <ImageWithFallback
                    src={t.avatar ?? undefined}
                    alt={t.firstName}
                    fallbackSrc="/avatarsinperfil.jpg"
                    className="w-6 h-6 rounded-full object-cover"
                  />
                  <span className="text-xs text-brand-text-muted">
                    {t.firstName} {t.firstLastName}
                  </span>
                </div>
              </label>
            ))
          ) : (
            <p className="text-xs text-brand-text italic p-2 text-center">
              No hay técnicos disponibles
            </p>
          )}
        </div>
      </div>

      {/* ── Botones ─────────────────────────────────────── */}
      <div className="flex gap-2 justify-end pt-1">
        <button
          type="button"
          onClick={onCancel}
          className="
            text-sm px-4 py-2 rounded-xl
            text-brand-text-muted border border-brand-border
            hover:bg-brand-bg transition-colors cursor-pointer
          "
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={loading}
          className="
            text-sm px-5 py-2 rounded-xl font-semibold
            bg-brand text-white
            hover:bg-brand-light transition-colors cursor-pointer
            disabled:opacity-50 disabled:cursor-not-allowed
          "
        >
          {loading ? 'Creando...' : 'Crear Orden'}
        </button>
      </div>
    </form>
  );
}
