import React, { useState } from "react";
import {
  Clock,
  AlertCircle,
  CheckCircle,
  PauseCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";


// 🔹 Card individual
 const WorkOrderCard = ( {order} ) => {
  const [showComments, setShowComments] = useState(false);
  

  return (
    <div className="w-full max-w-3xl mx-auto shadow-lg rounded-xl overflow-hidden border border-gray-200 bg-white">
      {/* HEADER FIJO */}
      <div className="sticky top-0 z-10 bg-red-600 text-white flex justify-between items-center px-4 py-2">
        <p className="font-semibold">
          Demorada desde <span className="font-bold">{order.delayedSince}</span>
        </p>
        <button className="text-sm bg-white text-red-600 font-semibold px-3 py-1 rounded-lg hover:bg-red-100 transition">
          Cerrar
        </button>
      </div>

      {/* CONTENIDO */}
      <div className="p-5 space-y-5">
        {/* Título y estado */}
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
            <AlertCircle className="text-red-500" size={20} />
            {order.title}
          </h2>
          <div className="flex gap-2">
            <button
              className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${
                order.status === "En espera"
                  ? "bg-yellow-100 text-yellow-700"
                  : order.status === "En curso"
                  ? "bg-blue-100 text-blue-700"
                  : "bg-green-100 text-green-700"
              }`}
            >
              {order.status === "En espera" && <PauseCircle size={16} />}
              {order.status === "En curso" && <Clock size={16} />}
              {order.status === "Completa" && <CheckCircle size={16} />}
              {order.status}
            </button>
          </div>
        </div>

        {/* Datos principales */}
        <div className="grid grid-cols-2 gap-4 text-sm text-gray-700">
          <div>
            <p className="font-medium">Fecha de vencimiento:</p>
            <p className="text-red-600 font-semibold">{order.dueDate} (Vencida)</p>
          </div>
          <div>
            <p className="font-medium">Prioridad:</p>
            <p className="text-red-600 font-semibold flex items-center gap-1">
              <AlertCircle size={14} />
              {order.priority}
            </p>
          </div>
          <div>
            <p className="font-medium">Asignado a:</p>
            <p>{order.assigned}</p>
          </div>
          <div>
            <p className="font-medium">Id. de orden de trabajo:</p>
            <p>#{order.id}</p>
          </div>
        </div>

        {/* Descripción */}
        <div>
          <p className="font-medium text-gray-800 mb-1">Descripción:</p>
          <p className="text-gray-700">{order.description}</p>
        </div>

        {/* Tiempo y tipo */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="font-medium">Tiempo estimado:</p>
            <p>{order.estimatedTime}</p>
          </div>
          <div>
            <p className="font-medium">Tipo de trabajo:</p>
            <p>{order.workType}</p>
          </div>
        </div>

        {/* Seguimiento */}
        <div>
          <h3 className="font-semibold text-gray-800 mb-2">
            Seguimiento de tiempos y costos
          </h3>
          <table className="w-full border border-gray-200 text-sm rounded-md overflow-hidden">
            <thead className="bg-gray-100 text-gray-800">
              <tr>
                <th className="text-left p-2">Parte</th>
                <th className="text-left p-2">Ubicación</th>
                <th className="text-left p-2">Cantidad</th>
                <th className="text-left p-2">Costo Unitario</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t">
                <td className="p-2">{order.part.name}</td>
                <td className="p-2">{order.part.location}</td>
                <td className="p-2">{order.part.qty}</td>
                <td className="p-2">${order.part.cost.toLocaleString()}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Comentarios */}
        <div className="border-t pt-3">
          <button
            onClick={() => setShowComments(!showComments)}
            className="flex items-center justify-between w-full text-left font-semibold text-gray-800 hover:text-blue-600 transition"
          >
            <span>Comentarios</span>
            {showComments ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </button>

          {showComments && (
            <div className="bg-gray-50 p-3 rounded-lg space-y-2 max-h-40 overflow-y-auto mt-2">
              {order.comments.map((c, i) => (
                <p key={i} className="text-sm text-gray-700">
                  <strong>{order.assigned}:</strong> {c}
                </p>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WorkOrderCard;
