import * as xlsx from 'xlsx';
import bcrypt from 'bcryptjs'
import { UserPg } from '../../models/postgreSQL/User.pg';
import { responseBuilder } from '../../utils/responseBuilder';
import { BadRequest } from '../../utils/httpError';
import { SubscriptionPg } from '../../models/postgreSQL/Subscription.pg';
import { subscriptionRepositoryPg } from '../../repositories/postgreSQL/subscription.repository.pg';
import { userRepositoryPg } from '../../repositories/postgreSQL/user.repository.pg';


export class BulkUploadService {

  /** 
   * Procesa un buffer de archivo Excel, valida las filas e inserta en la BD.
   * @param fileBuffer El archivo Excel en memoria
   * @param companyId El ID de la empresa a la que pertenecen estos usuarios
   */
  async processExcelFile(fileBuffer: Buffer, companyId: number) {
    // 1. Leer el buffer usando xlsx.read()
    const workbook: xlsx.WorkBook = xlsx.read(fileBuffer, { type: 'buffer' });
    // 2. Extraer la primera hoja de cálculo
    const sheetName: string = workbook.SheetNames[0];
    const sheet: xlsx.WorkSheet = workbook.Sheets[sheetName];
    // 3. Convertir la hoja a formato JSON: xlsx.utils.sheet_to_json(...)
    const data: UserPg[] = xlsx.utils.sheet_to_json(sheet);

    // 4. Limpiar cabeceras de Excel (quitar espacios en blanco laterales)
    const normalizedData: UserPg[] = data
      .map((row: any) => {
        const cleanRow: any = {};
        for (const key in row) {
          cleanRow[key.trim()] = row[key];
        }
        return cleanRow;
      })
      .filter((row: any) => row['Correo'] && row['Rol']); // Ignorar filas completamente vacías (sin correo ni rol)

    const subscription: SubscriptionPg | null = await subscriptionRepositoryPg.getSubscriptionByCompanyId(companyId);
    if (!subscription) throw BadRequest('No existe una suscripcion activa para esta empresa');
    const maxUsers: number | null = subscription.plan.maxUsers;
    const currentUser: number = await userRepositoryPg.countUsersByCompany(companyId);
    if (maxUsers !== null && currentUser >= maxUsers) throw BadRequest(` Ya se ha alcanzado el limite de usuarios para el plan ${subscription.plan.name}`);

    // 5. Construir el array de nuevos usuarios
    const usersToCreate = normalizedData.map((row: any) => {
      return {
        firstName: row['Primer Nombre']?.trim(),
        secondName: row['Segundo Nombre']?.trim(),
        firstLastName: row['Primer Apellido']?.trim(),
        secondLastName: row['Segundo Apellido']?.trim(),
        cedula: row['Cedula']?.toString().trim(),
        tipoDocumento: row['Tipo Documento']?.trim(),
        email: row['Correo']?.trim(),
        role: row['Rol']?.toLowerCase() as 'owner' | 'jefe' | 'tecnico',
        telefono: row['Telefono']?.toString().trim(), // Aseguramos que sea string
        companyId: companyId,
        mustChangePassword: true,
        passwordHash: bcrypt.hashSync(this.generateTempPassword(), 10),
        isActive: row['Estado']?.toLowerCase() === 'activo',
        avatar: row['Avatar'] || null,
        avatarPublicId: row['AvatarPublicId'] || null,
      }
    });

    if (usersToCreate.length === 0) throw BadRequest('No se encontraron usuarios para crear');

    // 6. Filtrar usuarios que YA EXISTEN en la BD (por email) para evitar duplicados
    const existingUsers: UserPg[] = await userRepositoryPg.getAllByCompany(companyId);
    const existingEmails: string[] = existingUsers.map(u => u.email.toLowerCase().trim());
    const newUsers = usersToCreate.filter(u => !existingEmails.includes(u.email.toLowerCase().trim()));

    if (newUsers.length === 0) {
      throw BadRequest('Todos los usuarios del archivo ya están registrados como activos. No hay nuevos usuarios para crear.');
    }

    // 7. Calcular slots disponibles usando el conteo de usuarios activos y recortar si se excede el límite
    const availableSlots = maxUsers !== null ? Math.max(0, maxUsers - currentUser) : null;

    let usersToInsert = newUsers;
    let omitted = 0;

    if (availableSlots !== null && newUsers.length > availableSlots) {
      usersToInsert = newUsers.slice(0, availableSlots); // solo los que caben
      omitted = newUsers.length - availableSlots;
    }

    // 8. Insertar en bloque (bulkCreate)
    const createdUsers = await userRepositoryPg.createBulkUsers(usersToInsert as UserPg[]);
    if (!createdUsers) throw BadRequest('Error al crear usuarios');

    // 9. Construir mensaje descriptivo con el resumen
    const skipped = usersToCreate.length - newUsers.length; // duplicados ignorados
    const message = omitted > 0
      ? `Se crearon ${usersToInsert.length} usuarios. ${omitted} omitidos por límite del plan "${subscription.plan.name}".${skipped > 0 ? ` ${skipped} ya existían y se ignoraron.` : ''}`
      : `Usuarios creados exitosamente.${skipped > 0 ? ` ${skipped} ya existían y se ignoraron.` : ''}`;

    const finalUsers: UserPg[] = Array.isArray(createdUsers[0]) ? createdUsers[0] : createdUsers as UserPg[];

    return responseBuilder(
      true,
      message, 
      {
        user: finalUsers
      }
    );


  }

  /**
   * Genera una contraseña aleatoria de 8 caracteres
   */
  private generateTempPassword(): string {
    // TODO: Implementar lógica de contraseña temporal
    return "12345678";
  }

}

const bulkUploadService = new BulkUploadService();
export default bulkUploadService;
