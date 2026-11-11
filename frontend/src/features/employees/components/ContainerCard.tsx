import { useState } from "react";
// Interfaces
import { Iuser } from "@/types/auth";
// Hooks
import { useEmployeesQuery } from "../hooks/TanStack-Query/useEmployeesQuery";
import { useEmployeeMutation } from "../hooks/TanStack-Query/useEmployeeMutation";
import { showConfirmDialog } from "@/services/swal";
// Componentes
import EmployeeCard from "./EmployeeCard";
import { MainForm } from "@/features/profile/components/MainForm";
import Modal from "@/components/common/Modal";

// Interfaces de los props
interface ContainerCardProps {
  showEmployeeList: boolean;
}

export default function ContainerCard({
  showEmployeeList,
}: ContainerCardProps) {
  // Hooks de TanStack Query
  const { data: allEmployees = [] } = useEmployeesQuery();
  const { deleteEmployeeMutation } = useEmployeeMutation();

  // Filtrar solo los empleados activos
  const employees = allEmployees.filter((e) => e.isActive !== false);

  // states - Id del empleado que esta siendo editado (null = ninguno)
  const [editingEmployeeId, setEditingEmployeeId] = useState<number | null>(
    null,
  );

  // Toggle: si ya está editando el mismo empleado, cancela. Si no, lo activa.
  const handleEditEmployee = (employeeId: number) => {
    setEditingEmployeeId((prev) => (prev === employeeId ? null : employeeId));
  };

  // funcion para eliminar un empleado con confirmación y TanStack Query
  const handleDeleteEmployee = async (employeeId: number) => {
    const result = await showConfirmDialog(
      "Eliminar Empleado",
      "¿Estás seguro de eliminar este empleado?",
    );
    if (!result.isConfirmed) return;
    await deleteEmployeeMutation.mutateAsync(employeeId);
  };

  return (
    <>
      {showEmployeeList && (
        <div className="overflow-y-auto w-full shadow-2xl bg-brand-card rounded-2xl p-4 max-h-150 border border-brand-border">
          <h2 className="text-brand-text-muted text-xl font-bold mb-4 sticky top-0 bg-brand-card backdrop-blur-sm p-3 rounded-lg -mx-2">
            Lista de Empleados ({employees?.length || 0})
          </h2>
          <ol className="space-y-2">
            {employees?.map((employee: Iuser) => (
              <li key={employee.id} className="animate-fadeIn">
                <EmployeeCard
                  id={employee.id}
                  firstName={employee.firstName}
                  secondName={employee.secondName}
                  firstLastName={employee.firstLastName}
                  secondLastName={employee.secondLastName}
                  email={employee.email}
                  role={employee.role}
                  telefono={employee.telefono}
                  avatar={employee.avatar}
                  isEditing={editingEmployeeId === employee.id}
                  onEditing={() => handleEditEmployee(employee.id)}
                  onDelete={() => handleDeleteEmployee(employee.id)}
                />
              </li>
            ))}
          </ol>
        </div>
      )}
      {editingEmployeeId && (
        <Modal
          onClose={() => setEditingEmployeeId(null)}
          title="Editar empleado"
        >
          <MainForm
            mode="edit"
            employeeId={editingEmployeeId}
            onCloseModal={() => setEditingEmployeeId(null)}
            className="w-full grid bg-white shadow-2xl p-4 sm:p-6 rounded-2xl grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 max-h-[85vh] overflow-y-auto"
          />
        </Modal>
      )}
    </>
  );
}
