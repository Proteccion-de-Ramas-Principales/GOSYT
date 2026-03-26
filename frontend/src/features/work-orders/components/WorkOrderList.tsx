import WorkOrderCard from "./WorkOrderCard";

// 🔹 Componente principal que lista varias órdenes
const WorkOrdersList = () => {
  const orders = [
    {
      id: 1,
      title: "impermeabilización terraza",
      dueDate: "10/03/2025, 9:00 AM",
      status: "En espera",
      priority: "Alta",
      assigned: "stiven felix",
      description: "Realizar la impermeabilización en el local 2 de la Tiguana.",
      estimatedTime: "5h",
      workType: "Reactiva",
      part: { name: "impermeabilizante", location: "General", qty: 0, cost: 25000 },
      comments: [
        "Enlace externo de orden de trabajo activado.",
        "Poner el orden de trabajo en espera.",
        "Ha reabierto la orden de trabajo y empezó a avanzar en ello.",
        "Completó el orden de trabajo.",
      ],
      delayedSince: "10/03/2025",
    },
    {
      id: 2,
      title: "impermeabilización terraza",
      dueDate: "10/03/2025, 9:00 AM",
      status: "En espera",
      priority: "Alta",
      assigned: "stiven felix",
      description: "Realizar la impermeabilización en el local 2 de la Tiguana.",
      estimatedTime: "5h",
      workType: "Reactiva",
      part: { name: "impermeabilizante", location: "General", qty: 0, cost: 25000 },
      comments: [
        "Enlace externo de orden de trabajo activado.",
        "Poner el orden de trabajo en espera.",
        "Ha reabierto la orden de trabajo y empezó a avanzar en ello.",
        "Completó el orden de trabajo.",
      ],
      delayedSince: "10/03/2025",
    }
  ];

  return (
    <div className="bg-brand-bg  w-full flex flex-col items-center justify-center">
      {orders.map((order) => (
        <WorkOrderCard key={order.id} order={order} />
      ))}
    </div>

  );
};

export default WorkOrdersList;