import React, { useState, useRef } from "react";
import {
  UserPlus,
  FileSpreadsheet,
  Download,
  UploadCloud,
  Users,
  CheckCircle2,
  Loader2,
  FileText,
  UserCheck,
  ShieldCheck,
} from "lucide-react";
import { useEmployeesQuery } from "../hooks/TanStack-Query/useEmployeesQuery";
import { useEmployeeMutation } from "../hooks/TanStack-Query/useEmployeeMutation";
import { showErrorDialog } from "@/services/swal";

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

  // Cálculo dinámico de métricas excluyendo superadmin (dueño de plataforma GOSYT)
  const companyStaff = employees.filter(
    (e) => e.isActive !== false && e.role !== "superadmin"
  );
  const totalEmployees = companyStaff.length;
  const totalOwners = companyStaff.filter((e) => e.role === "owner").length;
  const totalTecnicos = companyStaff.filter((e) => e.role === "tecnico").length;
  const totalJefes = companyStaff.filter((e) => e.role === "jefe").length;

  return (
    <section className="w-full max-w-6xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6 text-brand-text animate-fade-in">
      {/* 1. Encabezado Oficial GOSYT */}
      <header className="space-y-1.5 ">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-accent/15 text-brand-accent text-xs font-semibold">
          <Users className="w-3.5 h-3.5" />
          <span>Gestion de personal operativo</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Cargar Personal
        </h1>
        <p className="text-sm text-brand-text-muted max-w-2xl">
          Registra técnicos y supervisores para tu empresa de forma masiva
          mediante archivo Excel o de manera individual.
        </p>
      </header>

      {/* 2. Tarjetas de Métricas en Tiempo Real (TanStack Query) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        {/* Total Personal */}
        <div className="bg-brand-card border border-brand-border rounded-2xl p-4.5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-brand-text-muted uppercase tracking-wider">
              Total Personal
            </p>
            <p className="text-2xl font-black mt-1">
              {isLoading ? "..." : totalEmployees}
            </p>
          </div>
          <div className="p-3 bg-brand-accent/15 text-brand-accent rounded-xl">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* Propietarios / Owner */}
        <div className="bg-brand-card border border-brand-border rounded-2xl p-4.5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-brand-text-muted uppercase tracking-wider">
              Dueños / Owner
            </p>
            <p className="text-2xl font-black mt-1 text-indigo-600">
              {isLoading ? "..." : totalOwners}
            </p>
          </div>
          <div className="p-3 bg-indigo-500/15 text-indigo-600 rounded-xl">
            <ShieldCheck className="w-6 h-6" />
          </div>
        </div>

        {/* Técnicos Operativos */}
        <div className="bg-brand-card border border-brand-border rounded-2xl p-4.5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-brand-text-muted uppercase tracking-wider">
              Técnicos en Terreno
            </p>
            <p className="text-2xl font-black mt-1 text-emerald-500">
              {isLoading ? "..." : totalTecnicos}
            </p>
          </div>
          <div className="p-3 bg-emerald-500/15 text-emerald-500 rounded-xl">
            <UserCheck className="w-6 h-6" />
          </div>
        </div>

        {/* Jefes / Supervisores */}
        <div className="bg-brand-card border border-brand-border rounded-2xl p-4.5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-brand-text-muted uppercase tracking-wider">
              Supervisores / Jefes
            </p>
            <p className="text-2xl font-black mt-1 text-brand-accent">
              {isLoading ? "..." : totalJefes}
            </p>
          </div>
          <div className="p-3 bg-brand-accent/15 text-brand-accent rounded-xl">
            <UserPlus className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* 3. Selector de Pestañas (Carga Masiva vs Manual) */}
      <div className="inline-flex p-1.5 bg-brand-card border border-brand-border rounded-2xl gap-2 w-full sm:w-auto">
        <button
          type="button"
          onClick={() => setActiveTab("bulk")}
          className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
            activeTab === "bulk"
              ? "bg-brand-accent text-brand-dark shadow-xs"
              : "text-brand-text-muted hover:text-brand-text hover:bg-brand-bg"
          }  `}
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>Carga Masiva (Excel)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("manual")}
          className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
            activeTab === "manual"
              ? "bg-brand-accent text-brand-dark shadow-xs"
              : "text-brand-text-muted hover:text-brand-text hover:bg-brand-bg"
          }`}
        >
          <UserPlus className="w-4 h-4" />
          <span>Registro Manual</span>
        </button>
      </div>

      {/* contenido según activeTab */}
      {activeTab === "bulk" ? (
        <div className="space-y-6">
          {/* Tarjeta de Instrucciones y Descarga */}
          <div className="bg-brand-card border border-brand-border rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-base font-bold flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-brand-accent" />
                <span>Instrucciones de Carga Masiva</span>
              </h2>
              <p className="text-xs text-brand-text-muted max-w-xl leading-relaxed">
                Descarga la plantilla con las cabeceras requeridas (Nombre,
                Cédula, Correo, Rol, etc.). Completa los datos en Excel y súbela
                para sincronizar a tu equipo automáticamente.
              </p>
            </div>
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-brand-border bg-brand-bg hover:bg-brand-card text-brand-text text-xs font-semibold transition-all shadow-xs cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4 text-brand-accent" />
              <span>Descargar plantilla oficial</span>
            </button>
          </div>

          {/* Zona Drag & Drop */}
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-3xl p-8 sm:p-12 text-center transition-all flex flex-col items-center justify-center gap-4 ${
              dragActive
                ? "border-brand-accent bg-brand-accent/10 scale-[1.01]"
                : "border-brand-border bg-brand-card/50 hover:bg-brand-card/80"
            }`}
          >
            <div className="p-4 bg-brand-accent/15 text-brand-accent rounded-2xl shadow-xs">
              <UploadCloud className="w-10 h-10" />
            </div>
            <div className="space-y-1">
              <p className="text-base font-bold">
                Arrastra y suelta tu archivo Excel o CSV aquí
              </p>
              <p className="text-xs text-brand-text-muted">
                Formatos soportados:{" "}
                <span className="font-semibold text-brand-text">.xlsx</span>,{" "}
                <span className="font-semibold text-brand-text">.csv</span>{" "}
                (Máximo 10 MB)
              </p>
            </div>
            <label
              htmlFor="file-upload"
              className="mt-2 inline-flex items-center gap-2 px-6 py-3 bg-brand-accent hover:bg-brand-accent/90 text-brand-dark font-bold text-sm rounded-xl cursor-pointer transition-all shadow-xs"
            >
              <input
                id="file-upload"
                ref={fileInputRef}
                type="file"
                accept=".xlsx, .csv"
                className="hidden"
                onChange={handleFileChange}
              />
              <span>Examinar archivos</span>
            </label>
          </div>

          {/* Previsualización del archivo cargado */}
          {file && (
            <div className="bg-brand-card border-2 border-brand-accent/60 rounded-2xl p-5 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4 animate-fade-in">
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <div className="p-3 bg-brand-accent/20 text-brand-accent rounded-xl shrink-0">
                  <FileText className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold truncate max-w-xs sm:max-w-md">
                    {file.name}
                  </p>
                  <p className="text-xs text-brand-text-muted">
                    {(file.size / 1024).toFixed(1)} KB · Listo para procesar
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={handleCancelFile}
                  disabled={uploadMassiveMutation.isPending}
                  className="px-4 py-2.5 rounded-xl border border-brand-border bg-brand-bg hover:bg-brand-card text-brand-text text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleUploadMassive}
                  disabled={uploadMassiveMutation.isPending}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-brand-accent hover:bg-brand-accent/90 text-brand-dark font-bold text-xs transition-all shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {uploadMassiveMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Procesando...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Subir y Sincronizar</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Pestaña: Registro Manual de Empleado */
        <div className="bg-brand-card border border-brand-border rounded-2xl p-6 sm:p-8 shadow-xs">
          <div className="mb-6 space-y-1 border-b border-brand-border/60 pb-4">
            <h2 className="text-lg font-bold">
              Registro Individual de Personal
            </h2>
            <p className="text-xs text-brand-text-muted">
              Crea una cuenta individual para un técnico o supervisor que
              recibirá acceso a GOSYT.
            </p>
          </div>
          <form onSubmit={handleManualSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Primer Nombre */}
              <div className="space-y-1.5">
                <label
                  htmlFor="firstName"
                  className="text-xs font-semibold text-brand-text-muted"
                >
                  Primer Nombre <span className="text-brand-error">*</span>
                </label>
                <input
                  id="firstName"
                  type="text"
                  name="firstName"
                  value={manualForm.firstName}
                  onChange={handleManualChange}
                  placeholder="Ej: Carlos"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-brand-bg border border-brand-border text-sm text-brand-text focus:outline-hidden focus:border-brand-accent transition-colors"
                  required
                />
              </div>
              {/* Segundo Nombre */}
              <div className="space-y-1.5">
                <label
                  htmlFor="secondName"
                  className="text-xs font-semibold text-brand-text-muted"
                >
                  Segundo Nombre (Opcional)
                </label>
                <input
                  id="secondName"
                  type="text"
                  name="secondName"
                  value={manualForm.secondName}
                  onChange={handleManualChange}
                  placeholder="Ej: Andrés"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-brand-bg border border-brand-border text-sm text-brand-text focus:outline-hidden focus:border-brand-accent transition-colors"
                />
              </div>
              {/* Primer Apellido */}
              <div className="space-y-1.5">
                <label
                  htmlFor="firstLastName"
                  className="text-xs font-semibold text-brand-text-muted"
                >
                  Primer Apellido <span className="text-brand-error">*</span>
                </label>
                <input
                  id="firstLastName"
                  type="text"
                  name="firstLastName"
                  value={manualForm.firstLastName}
                  onChange={handleManualChange}
                  placeholder="Ej: Pérez"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-brand-bg border border-brand-border text-sm text-brand-text focus:outline-hidden focus:border-brand-accent transition-colors"
                  required
                />
              </div>
              {/* Segundo Apellido */}
              <div className="space-y-1.5">
                <label
                  htmlFor="secondLastName"
                  className="text-xs font-semibold text-brand-text-muted"
                >
                  Segundo Apellido (Opcional)
                </label>
                <input
                  id="secondLastName"
                  type="text"
                  name="secondLastName"
                  value={manualForm.secondLastName}
                  onChange={handleManualChange}
                  placeholder="Ej: Gómez"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-brand-bg border border-brand-border text-sm text-brand-text focus:outline-hidden focus:border-brand-accent transition-colors"
                />
              </div>
              {/* Tipo Documento */}
              <div className="space-y-1.5">
                <label
                  htmlFor="typeDocument"
                  className="text-xs font-semibold text-brand-text-muted"
                >
                  Tipo de Documento
                </label>
                <select
                  id="typeDocument"
                  name="tipoDocumento"
                  value={manualForm.tipoDocumento}
                  onChange={handleManualChange}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-brand-bg border border-brand-border text-sm text-brand-text focus:outline-hidden focus:border-brand-accent transition-colors cursor-pointer"
                >
                  <option value="CC">Cédula de Ciudadanía (CC)</option>
                  <option value="CE">Cédula de Extranjería (CE)</option>
                  <option value="NIT">NIT</option>
                  <option value="PP">Pasaporte</option>
                </select>
              </div>
              {/* Cédula */}
              <div className="space-y-1.5">
                <label
                  htmlFor="cedula"
                  className="text-xs font-semibold text-brand-text-muted"
                >
                  Número de Documento / Cédula{" "}
                  <span className="text-brand-error">*</span>
                </label>
                <input
                  id="cedula"
                  type="text"
                  name="cedula"
                  value={manualForm.cedula}
                  onChange={handleManualChange}
                  placeholder="Ej: 1020304050"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-brand-bg border border-brand-border text-sm text-brand-text focus:outline-hidden focus:border-brand-accent transition-colors"
                  required
                />
              </div>
              {/* Correo Electrónico */}
              <div className="space-y-1.5">
                <label
                  htmlFor="email"
                  className="text-xs font-semibold text-brand-text-muted"
                >
                  Correo Electrónico <span className="text-brand-error">*</span>
                </label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={manualForm.email}
                  onChange={handleManualChange}
                  placeholder="carlos.perez@empresa.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-brand-bg border border-brand-border text-sm text-brand-text focus:outline-hidden focus:border-brand-accent transition-colors"
                  required
                />
              </div>
              {/* Teléfono */}
              <div className="space-y-1.5">
                <label
                  htmlFor="telefono"
                  className="text-xs font-semibold text-brand-text-muted"
                >
                  Teléfono / Celular
                </label>
                <input
                  id="telefono"
                  type="tel"
                  name="telefono"
                  value={manualForm.telefono}
                  onChange={handleManualChange}
                  placeholder="Ej: +573001234567"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-brand-bg border border-brand-border text-sm text-brand-text focus:outline-hidden focus:border-brand-accent transition-colors"
                />
              </div>
              {/* Rol en la Empresa */}
              <div className="space-y-1.5 sm:col-span-2">
                <label
                  htmlFor="role"
                  className="text-xs font-semibold text-brand-text-muted"
                >
                  Rol Operativo en GOSYT{" "}
                  <span className="text-brand-error">*</span>
                </label>
                <select
                  id="role"
                  name="role"
                  value={manualForm.role}
                  onChange={handleManualChange}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-brand-bg border border-brand-border text-sm text-brand-text focus:outline-hidden focus:border-brand-accent transition-colors cursor-pointer"
                >
                  <option value="tecnico">
                    Técnico Operativo (ejecuta órdenes y sube evidencias)
                  </option>
                  <option value="jefe">
                    Supervisor / Jefe de Área (crea y asigna órdenes)
                  </option>
                </select>
              </div>
            </div>
            {/* Botón Submit Manual */}
            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                disabled={createEmployeeMutation.isPending}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 bg-brand-accent hover:bg-brand-accent/90 text-brand-dark font-bold text-sm rounded-xl transition-all shadow-xs cursor-pointer disabled:opacity-50"
              >
                {createEmployeeMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Registrando empleado...</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    <span>Registrar Empleado</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
