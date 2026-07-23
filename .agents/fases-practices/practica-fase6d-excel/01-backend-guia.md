# Guía Backend: Generación de Plantilla Excel (exceljs)

Esta guía te permite crear el endpoint que el cliente consumirá para descargar la plantilla "oficial" de GOSYT. Usaremos `exceljs` porque permite bloquear celdas, pintar colores y definir *Data Validations* (ejem. un dropdown para seleccionar "role").

## 1. Instalación
```bash
npm install exceljs
npm install -D @types/exceljs
```

## 2. Controller (`downloadTemplate.ts`)
Crea un nuevo método en tu controller de usuarios (ej. `bulkUpload.controller.ts` o uno nuevo).

```typescript
import { Request, Response } from 'express';
import ExcelJS from 'exceljs';

export const downloadEmployeesTemplate = async (req: Request, res: Response) => {
  try {
    const workbook = new ExcelJS.Workbook();
    // Creador y metadatos
    workbook.creator = 'GOSYT App';
    
    // Crear la hoja de trabajo
    const sheet = workbook.addWorksheet('Plantilla Empleados', {
      views: [{ state: 'frozen', ySplit: 1 }] // Congelar la primera fila
    });

    // Definir las columnas estrictas
    sheet.columns = [
      { header: 'Primer Nombre (*)', key: 'firstName', width: 25 },
      { header: 'Segundo Nombre', key: 'secondName', width: 20 },
      { header: 'Primer Apellido (*)', key: 'firstLastName', width: 25 },
      { header: 'Segundo Apellido', key: 'secondLastName', width: 20 },
      { header: 'Email (*)', key: 'email', width: 30 },
      { header: 'Rol (*)', key: 'role', width: 15 },
      { header: 'Teléfono', key: 'telefono', width: 20 },
      { header: 'Identificación (*)', key: 'identificacion', width: 20 },
    ];

    // Darle estilo a los Headers (Fila 1)
    sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    sheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF004080' } // Azul oscuro GOSYT
    };

    // (Opcional) Validación de Datos para el "Rol" en las filas 2 a 1000
    for(let i = 2; i <= 1000; i++) {
        sheet.getCell(`F${i}`).dataValidation = {
            type: 'list',
            allowBlank: false,
            formulae: ['"tecnico,jefe"'], // Opciones disponibles
            showErrorMessage: true,
            errorTitle: 'Rol inválido',
            error: 'Por favor selecciona "tecnico" o "jefe"'
        };
    }

    // Configurar los Headers de la petición HTTP para descargar un archivo
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="Plantilla_Empleados_GOSYT.xlsx"');

    // Escribir el buffer directamente en la respuesta (Stream)
    await workbook.xlsx.write(res);
    res.end();

  } catch (error) {
    console.error('Error generando plantilla:', error);
    res.status(500).json({ error: 'Error al generar la plantilla de Excel' });
  }
};
```

## 3. Registrar en las Rutas (`user.routes.ts`)
Asegúrate de registrar la ruta **ANTES** de la ruta `/:id` para evitar conflictos de parámetros.

```typescript
router.get(
    "/download-template", 
    verifyToken, 
    verifyRole(["owner", "jefe"]), 
    downloadEmployeesTemplate
);
```

## Mejores Prácticas
1. **No guardes archivos en el disco del servidor**: Por eso usamos `await workbook.xlsx.write(res)`. Convierte la memoria RAM temporal directamente a la red del cliente sin gastar espacio de disco (Evita problemas de permisos).
2. **Usa `DataValidation` en Exceljs**: Como en el ejemplo, fuérzale al usuario final a elegir variables cerradas usando Listas desplegables en Excel (ayuda a evitar que escriban "técnico" con tilde y dañen el backend).
