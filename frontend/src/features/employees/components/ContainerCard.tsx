import { useMemo, useState } from "react";
import { Users } from "lucide-react";
import { Iuser } from "@/types/auth";
import { useEmployeesQuery } from "../hooks/TanStack-Query/useEmployeesQuery";
import { useEmployeeMutation } from "../hooks/TanStack-Query/useEmployeeMutation";
import { showConfirmDialog } from "@/services/swal";
import EmployeeCard from "./EmployeeCard";
import { MainForm } from "@/features/profile/components/MainForm";
import Modal from "@/components/common/Modal";

interface ContainerCardProps {
  showEmployeeList: boolean;
  searchTerm?: string;
  onClearSearch?: () => void;
}

export default function ContainerCard({
  showEmployeeList,
  searchTerm = "",
  onClearSearch,
}: ContainerCardProps) {
  const { data: allEmployees = [], isPending } = useEmployeesQuery();
  const { deleteEmployeeMutation } = useEmployeeMutation();

  const [editingEmployeeId, setEditingEmployeeId] = useState<number | null>(
    null,
  );

  const activeEmployees = useMemo(
    () => allEmployees.filter((e) => e.isActive !== false),
    [allEmployees],
  );

  const filteredEmployees = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return activeEmployees;

    return activeEmployees.filter((emp) => {
      const fullName = [
        emp.firstName,
        emp.secondName,
        emp.firstLastName,
        emp.secondLastName,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return (
        fullName.includes(query) ||
        (emp.email || "").toLowerCase().includes(query) ||
        (emp.role || "").toLowerCase().includes(query) ||
        String(emp.telefono || "").toLowerCase().includes(query)
      );
    });
  }, [activeEmployees, searchTerm]);

  const handleEditEmployee = (employeeId: number) => {
    setEditingEmployeeId((prev) => (prev === employeeId ? null : employeeId));
  };

  const handleDeleteEmployee = async (employeeId: number) => {
    const result = await showConfirmDialog(
      "Eliminar Empleado",
      "¿Estás seguro de eliminar este empleado?",
    );
    if (!result.isConfirmed) return;
    await deleteEmployeeMutation.mutateAsync(employeeId);
  };

  if (!showEmployeeList) return null;

  return (
    <>
      <div className="w-full shadow-sm bg-brand-card rounded-2xl p-4 sm:p-6 border border-brand-border">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-brand-border">
          <h2 className="text-brand-text text-lg sm:text-xl font-bold flex items-center gap-2">
            <Users className="size-5 text-brand" />
            Lista de Empleados ({filteredEmployees.length}
            {searchTerm.trim() ? ` de ${activeEmployees.length}` : ""})
          </h2>
        </div>

        {isPending ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {[0, 1, 2].map((key) => (
              <div
                key={key}
                className="h-36 animate-pulse rounded-xl border border-brand-border bg-brand-bg"
              />
            ))}
          </div>
        ) : filteredEmployees.length === 0 ? (
          <div className="py-10 text-center space-y-3">
            <p className="text-sm text-brand-text-muted">
              {searchTerm.trim()
                ? `No se encontraron empleados que coincidan con "${searchTerm.trim()}".`
                : "Aún no hay empleados activos registrados."}
            </p>
            {searchTerm.trim() && onClearSearch && (
              <button
                type="button"
                onClick={onClearSearch}
                className="rounded-full border border-brand px-4 py-1.5 text-xs font-semibold text-brand hover:bg-brand hover:text-white transition-colors cursor-pointer"
              >
                Limpiar búsqueda
              </button>
            )}
          </div>
        ) : (
          <ol className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredEmployees.map((employee: Iuser) => (
              <li key={employee.id} className="animate-fadeIn min-w-0">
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
        )}
      </div>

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
