import * as xlsx from 'xlsx';
import bulkUploadService from './src/services/bulkUpload.service';

async function test() {
  console.log("--- INICIANDO PRUEBA DE TRANSFORMACIÓN EXCEL ---");
  
  // 1. Crear un libro de Excel falso en memoria
  const workbook = xlsx.utils.book_new();
  
  // 2. Crear datos de prueba (como si fuera un Excel real)
  const worksheetData = [
    { Nombre: "Stiven", Apellido: "Ramirez", Correo: "stiven@test.com", Rol: "owner", Telefono: "12345678" },
    { Nombre: "Maria", Apellido: "Gomez", Correo: "maria@test.com", Rol: "tecnico", Telefono: "98765432" }
  ];
  const worksheet = xlsx.utils.json_to_sheet(worksheetData);
  
  // 3. Añadir la hoja al libro
  xlsx.utils.book_append_sheet(workbook, worksheet, "Empleados");
  
  // 4. Convertir el libro a Buffer para simular lo que llega por el endpoint (multer)
  const fileBuffer = xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' });
  
  console.log("Buffer de excel generado simulando subida.");
  console.log("Ejecutando servicio...");

  // 5. Llamar a tu código
  await bulkUploadService.processExcelFile(fileBuffer, 1);
  
  console.log("--- PRUEBA FINALIZADA ---");
}

test();
