import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContexts';
import ImageWithFallback from '@/components/common/ImageWithFallback';
import { Loader2 } from 'lucide-react';
import type { CreateWorkOrderPayload, WorkOrderPriority } from '../types/workOrder.types';

interface WorkOrderFormProps {
  onSubmit: (payload: CreateWorkOrderPayload) => Promise<void>;
  onCancel: () => void;
  isCreating?: boolean;
}

export default function WorkOrderForm({
  onSubmit,
  onCancel,
  isCreating = false,
}: WorkOrderFormProps) {
  // Obtenemos la lista de employees del contexto global (ya cargada en AuthContext)
  const { employees } = useAuth();

  // Los técnicos disponibles para asignar
  const tecnicos = employees.filter((e) => e.role === 'tecnico');

  // Estado del formulario
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [prioridad, setPrioridad] = useState<WorkOrderPriority>('media');
  const [fechaLimite, setFechaLimite] = useState('');
  const [tecnicoIds, setTecnicoIds] = useState<number[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Toggle de selección de técnicos
  const toggleTecnico = (id: number) => {
    setTecnicoIds((prev) =>
      prev.includes(id) ? prev.filter((tid) => tid !== id) : [...prev, id]
    );
  };

  // Validaciones básicas
  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!titulo.trim()) newErrors.titulo = 'El título es requerido';
    if (!descripcion.trim()) newErrors.descripcion = 'La descripción es requerida';
    if (titulo.length > 120) newErrors.titulo = 'Máximo 120 caracteres';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Enviar formulario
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

  // Estilo moderno y accesible de inputs
  const inputClass = `
    w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl
    bg-slate-50 border border-slate-200 text-slate-800
    placeholder:text-slate-400
    focus:bg-white focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/20
    transition-all
  `;

  const labelClass = 'text-xs font-bold text-slate-700 tracking-wide';
  const errorClass = 'text-xs text-rose-600 mt-1 font-medium';

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 w-full">
      {/* Título */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="titulo" className={labelClass}>
          Título de la orden <span className="text-rose-500">*</span>
        </label>
        <input
          id="titulo"
          type="text"
          className={inputClass}
          placeholder="Ej: Mantenimiento preventivo de transformador"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          maxLength={120}
        />
        {errors.titulo && <p className={errorClass}>{errors.titulo}</p>}
      </div>

      {/* Descripción */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="descripcion" className={labelClass}>
          Descripción detallada <span className="text-rose-500">*</span>
        </label>
        <textarea
          id="descripcion"
          className={`${inputClass} resize-none`}
          placeholder="Describe la tarea, ubicación o anomalía a intervenir..."
          rows={3}
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
        />
        {errors.descripcion && <p className={errorClass}>{errors.descripcion}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Prioridad */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="prioridad" className={labelClass}>
            Nivel de prioridad
          </label>
          <select
            id="prioridad"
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
        <div className="flex flex-col gap-1.5">
          <label htmlFor="fechalimite" className={labelClass}>
            Fecha límite (opcional)
          </label>
          <input
            id="fechalimite"
            type="date"
            className={inputClass}
            value={fechaLimite}
            onChange={(e) => setFechaLimite(e.target.value)}
            min={new Date().toISOString().split('T')[0]}
          />
        </div>
      </div>

      {/* Asignar técnicos (Checklist) */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <span className={labelClass}>Técnicos asignados</span>
          <span className="text-xs text-slate-500 font-medium">
            {tecnicoIds.length} seleccionado{tecnicoIds.length !== 1 ? 's' : ''}
          </span>
        </div>
        <div className="max-h-36 overflow-y-auto border border-slate-200 rounded-xl bg-slate-50/50 p-2 space-y-1.5 custom-scrollbar">
          {tecnicos.length > 0 ? (
            tecnicos.map((t) => {
              const isSelected = tecnicoIds.includes(t.id);
              return (
                <label
                  htmlFor={`check-${t.id}`}
                  key={t.id}
                  className={`
                    flex items-center justify-between p-2 rounded-lg cursor-pointer transition-colors
                    ${
                      isSelected
                        ? 'bg-brand/10 border border-brand/30 text-brand-dark'
                        : 'hover:bg-slate-100/80 border border-transparent text-slate-700'
                    }
                  `}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <input
                      id={`check-${t.id}`}
                      type="checkbox"
                      className="w-4 h-4 accent-brand cursor-pointer rounded"
                      checked={isSelected}
                      onChange={() => toggleTecnico(t.id)}
                    />
                    <ImageWithFallback
                      src={t.avatar ?? undefined}
                      alt={t.firstName}
                      fallbackSrc="/avatarsinperfil.jpg"
                      className="w-6 h-6 rounded-full object-cover border border-slate-200 shrink-0"
                    />
                    <span className="text-xs font-medium truncate">
                      {t.firstName} {t.firstLastName}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400 capitalize shrink-0 ml-2">
                    {t.role}
                  </span>
                </label>
              );
            })
          ) : (
            <p className="text-xs text-slate-400 italic p-3 text-center">
              No hay técnicos registrados disponibles en la empresa.
            </p>
          )}
        </div>
      </div>

      {/* Botones de acción */}
      <div className="flex gap-2.5 justify-end pt-2 border-t border-slate-100">
        <button
          type="button"
          onClick={onCancel}
          className="
            text-xs sm:text-sm px-4 py-2.5 rounded-xl font-medium
            text-slate-600 border border-slate-200
            hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer
          "
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={isCreating}
          className="
            inline-flex items-center gap-2
            text-xs sm:text-sm px-5 py-2.5 rounded-xl font-semibold
            bg-brand text-white shadow-sm
            hover:bg-brand-light transition-all cursor-pointer
            disabled:opacity-50 disabled:cursor-not-allowed
          "
        >
          {isCreating && <Loader2 size={15} className="animate-spin" />}
          <span>{isCreating ? 'Creando orden...' : 'Crear orden'}</span>
        </button>
      </div>
    </form>
  );
}
