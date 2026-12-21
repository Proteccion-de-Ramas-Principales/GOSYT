import { useState } from "react";
import { MainForm } from "@/features/profile/components/MainForm";
import Button from "@/components/common/Button";
import ContainerCard from "@/features/employees/components/ContainerCard";
import FilteredSearch from "@/components/common/FilteredSearch";
import { BsCaretDownFill, BsCaretUpFill } from "react-icons/bs";

export default function ViewEmployees() {
  const [showEmployeeList, setShowEmployeeList] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [creatingEmployee, setCreatingEmployee] = useState<boolean>(false);

  const toggleEmployeeList = () => {
    setShowEmployeeList((prev) => !prev);
  };

  const toggleCreatingEmployee = () => {
    setCreatingEmployee((prev) => !prev);
  };

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    if (value.trim() && !showEmployeeList) {
      setShowEmployeeList(true);
    }
  };

  return (
    <>
      <section className="w-full max-w-7xl mx-auto p-4 md:p-6">
        <div className="flex flex-col gap-4 sm:gap-5">
          <FilteredSearch value={searchTerm} onChange={handleSearchChange} />

          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              className="flex items-center justify-center sm:min-w-50 px-6 py-3 bg-brand-accent text-brand-dark font-semibold rounded-xl cursor-pointer hover:bg-brand-accent/80 active:scale-95 transition-all shadow-sm hover:shadow-md"
              onClick={toggleEmployeeList}
            >
              {showEmployeeList ? "Ocultar Empleados" : "Mostrar Empleados"}
              <span className="ml-2 text-base">
                {showEmployeeList ? <BsCaretUpFill /> : <BsCaretDownFill />}
              </span>
            </Button>
            <Button
              onClick={toggleCreatingEmployee}
              className="flex items-center justify-center sm:min-w-50 px-6 py-3 bg-brand text-white font-semibold rounded-xl cursor-pointer hover:bg-brand-light active:scale-95 transition-all shadow-sm hover:shadow-md"
            >
              {creatingEmployee ? "Cancelar" : "Crear Empleado"}
            </Button>
          </div>
        </div>
      </section>

      {showEmployeeList && (
        <section className="w-full max-w-7xl mx-auto px-4 pb-6 md:px-6">
          <ContainerCard
            showEmployeeList={showEmployeeList}
            searchTerm={searchTerm}
            onClearSearch={() => setSearchTerm("")}
          />
        </section>
      )}

      {creatingEmployee && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="relative w-full max-w-4xl">
            <button
              type="button"
              onClick={toggleCreatingEmployee}
              aria-label="Cerrar modal"
              className="absolute -top-12 right-0 sm:-top-14 sm:-right-2 w-10 h-10 bg-red-500 text-white font-bold rounded-xl cursor-pointer hover:bg-red-600 active:scale-95 transition-all flex items-center justify-center shadow-lg"
            >
              ✕
            </button>
            <MainForm
              mode="create"
              onCloseModal={toggleCreatingEmployee}
              className="w-full grid bg-white shadow-2xl p-4 sm:p-6 rounded-2xl grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 max-h-[85vh] overflow-y-auto"
            />
          </div>
        </div>
      )}
    </>
  );
}
