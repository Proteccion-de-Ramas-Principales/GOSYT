import * as xlsx from 'xlsx';
import userRepositoryPg from '../repositories/userRepository.pg';
// TODO: Importa bcrypt para generar el hash de la contraseña
import bcrypt from 'bcryptjs'
import { UserPg } from '../models/pg/User.pg';
import { responseBuilder } from '../utils/response-builder';
import { BadRequest } from '../utils/httpError';
import { SubscriptionPg } from '../models/pg/Subscription.pg';
import subscriptionRepositoryPg from '../repositories/subscriptionRepository.pg';


export class BulkUploadService {
  
  /** 
   * Procesa un buffer de archivo Excel, valida las filas e inserta en la BD.
   * @param fileBuffer El archivo Excel en memoria
   * @param companyId El ID de la empresa a la que pertenecen estos usuarios
   */
  async processExcelFile(fileBuffer: Buffer, companyId: number) {
    // 1. Leer el buffer usando xlsx.read()
    const workbook: xlsx.WorkBook = xlsx.read(fileBuffer, { type: 'buffer'});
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

    // 5. Construir el array de nuevos usuarios
    const usersToCreate = normalizedData.map((row: any) => {
      console.log('Fila leída:', row);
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
        companyId: companyId ,
        mustChangePassword: true,
        passwordHash: bcrypt.hashSync(this.generateTempPassword(), 10),
        isActive: row['Estado']?.toLowerCase() === 'activo',
        avatar: row['Avatar'] || null,
        avatarPublicId: row['AvatarPublicId'] || null,
      }
    });

    const subscription: SubscriptionPg | null = await subscriptionRepositoryPg.getSubscriptionByCompanyId(companyId);
    if(!subscription) throw BadRequest('No existe una suscripcion activa para esta empresa');
    const maxUsers: number | null = subscription.plan.maxUsers;
    const currentUser: number = await userRepositoryPg.counUsersByCompany(companyId);
    if(maxUsers !== null && currentUser >= maxUsers) throw BadRequest(` Ya se ha alcanzado el limite de usuarios para el plan ${subscription.plan.name}`);

    
    // 5. Insertar en bloque (bulkCreate) en la base de datos usando UserPg

       const createdUsers: UserPg[] | UserPg = await userRepositoryPg.createBulkUsers(usersToCreate as UserPg[]);
       console.log('Usuarios creados:', createdUsers[0]);

       if(!createdUsers) throw BadRequest('Error al crear usuarios');

       // 6. extraer solo los datos array no el objecto completo
       const finalUsers: UserPg[] = Array.isArray(createdUsers[0]) ? createdUsers[0] : createdUsers;
      
       return responseBuilder(
        'Usuarios creados exitosamente',
        finalUsers,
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
