import  { useState } from "react";
import {
  Clock,
  AlertCircle,
  CheckCircle,
  PauseCircle,
  ChevronDown,
  ChevronUp,
  Bell,
  X,
  Info,
  AlertTriangle,
} from "lucide-react";


// 🔹 Card individual
const WorkOrderCard = ({ order }: { order: any }) => {
  const [showComments, setShowComments] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  // 🔔 Estructura de notificaciones
  const notifications = [
    {
      id: 1,
      type: "warning",
      message: "Esta orden está próxima a vencer",
      timestamp: "Hace 2 horas",
      read: false
    },
    {
      id: 2,
      type: "error",
      message: "Falta asignar recursos para completar",
      timestamp: "Hace 5 horas",
      read: false
    },
    {
      id: 3,
      type: "info",
      message: "Nuevo comentario agregado por el supervisor",
      timestamp: "Hace 1 día",
      read: true
    },
    {
      id: 4,
      type: "success",
      message: "Materiales aprobados y en camino",
      timestamp: "Hace 2 días",
      read: true
    }
  ];

  const unreadCount = notifications.filter(n => !n.read).length;


  return (
    <div className=" w-full max-w-3xl mx-auto shadow-lg rounded-xl overflow-hidden border border-gray-200 bg-white">
      {/* HEADER FIJO */}
      <div className="sticky top-0 z-10 bg-brand-accent text-brand-text-muted flex justify-between items-center px-4 py-2">
        <p className="font-semibold">
          Demorada desde <span className="font-bold">{order.delayedSince}</span>
        </p>
        <div className="flex items-center gap-3">
          {/* 🔔 Botón de notificaciones */}
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative text-white hover:text-red-100 transition"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-brand-bg text-brand-text-muted text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          <button className="text-sm bg-white text-brand-text-muted font-semibold px-3 py-1 rounded-lg hover:bg-red-100 transition">
            Cerrar
          </button>
        </div>
      </div>

      {/* 🔔 PANEL DE NOTIFICACIONES */}
      {showNotifications && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-200">
          <div className="p-4">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                <Bell size={18} className="text-blue-600" />
                Notificaciones
                {unreadCount > 0 && (
                  <span className="bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full">
                    {unreadCount} nuevas
                  </span>
                )}
              </h3>
              <button
                onClick={() => setShowNotifications(false)}
                className="text-gray-500 hover:text-gray-700 transition"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto">
              {notifications.map((notification) => {
                // Estilos según el tipo de notificación
                const notificationStyles = {
                  success: {
                    bg: "bg-green-50 border-green-200",
                    icon: <CheckCircle size={16} className="text-green-600" />,
                    textColor: "text-green-800",
                    dotColor: "bg-green-500"
                  },
                  error: {
                    bg: "bg-red-50 border-red-200",
                    icon: <AlertCircle size={16} className="text-red-600" />,
                    textColor: "text-red-800",
                    dotColor: "bg-red-500"
                  },
                  warning: {
                    bg: "bg-yellow-50 border-yellow-200",
                    icon: <AlertTriangle size={16} className="text-yellow-600" />,
                    textColor: "text-yellow-800",
                    dotColor: "bg-yellow-500"
                  },
                  info: {
                    bg: "bg-blue-50 border-blue-200",
                    icon: <Info size={16} className="text-blue-600" />,
                    textColor: "text-blue-800",
                    dotColor: "bg-blue-500"
                  }
                };

                const style = notificationStyles[notification.type as keyof typeof notificationStyles];

                return (
                  <div
                    key={notification.id}
                    className={`${style.bg} border rounded-lg p-3 transition-all hover:shadow-md ${!notification.read ? 'ring-2 ring-blue-300' : ''
                      }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5">{style.icon}</div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className={`text-sm font-medium ${style.textColor}`}>
                            {notification.message}
                          </p>
                          {!notification.read && (
                            <span className={`${style.dotColor} h-2 w-2 rounded-full flex-shrink-0 mt-1`}></span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 mt-1">{notification.timestamp}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {notifications.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Bell size={32} className="mx-auto mb-2 opacity-50" />
                <p className="text-sm">No hay notificaciones</p>
              </div>
            )}
          </div>
        </div>
      )}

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
              className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${order.status === "En espera"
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
              {order.comments.map((c: any, i: number) => (
                <p key={i} className="text-sm text-gray-700">
                  <strong>{order.assigned}:</strong> {c}
                </p>
              ))}
            </div>
          )}
        </div>
      </div>
      {/** notificaciones */}
    </div>

  );
};

export default WorkOrderCard;
