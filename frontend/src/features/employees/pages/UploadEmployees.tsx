import React, { useState, useRef } from "react";
import {
  UserPlus,
  FileSpreadsheet,
  Download,
  UploadCloud,
  Users,
  CheckCircle2,
  X,
  Loader2,
  FileText,
  UserCheck,
} from "lucide-react";
import { useEmployeesQuery } from "../hooks/TanStack-Query/useEmployeesQuery";
import { useEmployeeMutation } from "../hooks/TanStack-Query/useEmployeeMutation";
import { showErrorDialog } from "@/services/swal";
import { UNSAFE_AwaitContextProvider } from "react-router-dom";

export default function UploadEmployees() {
  //1. Hooks de TansStack Query
  const { data: employees = [], isLoading } = useEmployeesQuery();
  const { uploadMassiveMutation, createEmployeeMutation } =
    useEmployeeMutation();

  //2. Control de Pestañas  ("bulk" = masiva, "manual" = formulario individual)
  const [activeTab, setActiveTab] = useState<"bulk" | "manual">("bulk");

  // 3. Estados para la Carga de Archivo (useRef + File)
  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  //4. Estado para el Formulario Manual
  const [manualForm, setManualForm] = useState({
    firstName: "",
    secondName: "",
    firstLastName: "",
    secondLastName: "",
    tipoDocumento: "CC",
    cedula: "",
    email: "",
    telefono: "",
    role: "tecnico" as "tecnico" | "jefe",
  });

  // Descarga de Plantilla Oficial CSV lista para diligenciar
  const handleDownloadTemplate = () => {
    const headers =
      "Primer Nombre,Segundo Nombre,Primer Apellido,Segundo Apellido,Cedula,Tipo Documento,Correo,Rol,Telefono,Estado\n";

    const example1 =
      "Carlos,Andres,Perez,Gomez,1020304050,CC,carlos.perez@gosyt.com,tecnico,3001234567,activo\n";

    const example2 =
      "Maria,Fernanda,Rodriguez,,1030405060,CC,maria.rodriguez@gosyt.com,jefe,3109876543,activo\n";

    const blob = new Blob([headers + example1 + example2], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "plantilla_empleados.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Manejo de archivo seleccionado por input
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  };

  // Arrastrar y soltar (Drag and Drop)
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      const ext = droppedFile.name.split(".").pop()?.toLowerCase();
      if (ext === "xlsx" || ext === "csv") {
        setFile(droppedFile);
      } else {
        showErrorDialog(
          "Formato no permitido",
          "Solo se permiten archivos .xlsx o .csv",
        );
      }
    }
  };

  //Cancelar archivo y resetear el input usando useRef
  const handleCancelFile = () => {
    setFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Enviar archivo masivo mediante TanStack Mutation
  const handleUploadMassive = async () => {
    if (!file) {
      showErrorDialog(
        "Archivo requerido",
        "Por favor selecciona un archivo Excel o CSV.",
      );
      return;
    }
    try {
      await uploadMassiveMutation.mutateAsync(file || new File([], ""));
      handleCancelFile();
    } catch (error) {
      console.error("Error al subir archivo masivo: ", error);
    }
  };

  // Manejadores del formulario Manual
  const handleManualChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setManualForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !manualForm.firstName ||
      !manualForm.firstLastName ||
      !manualForm.email ||
      !manualForm.cedula
    ) {
      showErrorDialog(
        "Campos requeridos",
        "Nombre, apellido, cédula y correo son obligatorios.",
      );
      return;
    }

    try {
      await createEmployeeMutation.mutateAsync(manualForm);
      // Resetea el formulario tras crear exitosamente
      setManualForm({
        firstName: "",
        secondName: "",
        firstLastName: "",
        secondLastName: "",
        tipoDocumento: "CC",
        cedula: "",
        email: "",
        telefono: "",
        role: "tecnico",
      });
    } catch (error) {
      console.error("Error al registrar empleado:", error);
    }
  };

  //Calculo dinamico de metricas a partir del cache de TanStack Query
  const totalEmployees = employees.length;
  const totalTecnicos = employees.filter((e) => e.role === "tecnico").length;
  const totalJefes = employees.filter((e) => e.role === "jefe").length;

  return (
    <>
      {/* Header Section - Controles principales  className="  w-full min-h-screen p-4 md:p-6 lg:ml-[220px] lg:w-[calc(100%-220px)] */}
      <section className="w-full max-w-7xl mx-auto min-h-screen p-4 md:p-6">
        {/* Container principal con diseño responsivo */}
        <div className="flex flex-col gap-4 sm:gap-6">
          {/* Botones de acción */}
          <div className="flex flex-col sm:flex-row gap-3 w-full">
            <div className=" bg-brand-card backdrop-blur-sm p-4 rounded-2xl flex flex-col gap-3">
              <div>
                <p>
                  ¡Si no tienes personal registrado, puedes descargar la
                  plantilla para subirlo!
                </p>
                <br />
                <p>
                  si ya tienes personal registrado, puedes descargar la
                  plantilla para actualizarlo
                </p>
              </div>
              <button className="flex-1 sm:flex-none sm:min-w-[200px] px-6 py-3 bg-brand-accent text-brand-dark font-bold rounded-xl cursor-pointer hover:bg-brand-accent/80 active:scale-95 transition-all shadow-lg hover:shadow-xl">
                Descargar plantilla
              </button>
              <label
                htmlFor="file"
                className="sm:flex-none sm:min-w-[200px] px-6 py-3 bg-brand-accent text-brand-dark text-center font-bold rounded-xl cursor-pointer hover:bg-brand-accent/80 active:scale-95 transition-all shadow-lg hover:shadow-xl"
              >
                <input
                  id="file"
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx, .csv"
                  className="hidden"
                  onChange={handleFileChange}
                />
                <span className="text-brand-dark font-bold">
                  Cargar plantilla de Empleados
                </span>
              </label>
            </div>
          </div>
        </div>
      </section>
      {/* mostrar un modal para subir el archivo */}
      {file && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-brand-card border-2 border-brand-accent w-2xl py-5 px-5 rounded-2xl flex flex-col gap-2">
            <p className="text-brand-text-muted">
              Archivo seleccionado: {file.name}
            </p>
            <button
              onClick={handleUploadFile}
              className="flex-1 sm:flex-none sm:min-w-[200px] px-6 py-3 bg-brand-accent text-brand-dark font-bold rounded-xl cursor-pointer hover:bg-brand-accent/80 active:scale-95 transition-all shadow-lg hover:shadow-xl "
            >
              Subir
            </button>
            <button
              onClick={handleCancel}
              className="sm:flex-none sm:min-w-[200px] px-6 py-3 bg-red-500 text-brand-card font-bold rounded-xl cursor-pointer hover:bg-brand-accent active:scale-95 transition-all shadow-lg hover:shadow-xl"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
    </>
  );
}
