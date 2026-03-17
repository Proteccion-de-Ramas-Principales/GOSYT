import * as xlsx from 'xlsx';
import userRepositoryPg from '../repositories/userRepository.pg';
// TODO: Importa bcrypt para generar el hash de la contraseña
import bcrypt from 'bcryptjs'
import { UserPg } from '../models/pg/User.pg';
import { responseBuilder } from '../utils/response-builder';


export class BulkUploadService {
  
  /** 
   * Procesa un buffer de archivo Excel, valida las filas e inserta en la BD.
   * @param fileBuffer El archivo Excel en memoria
   * @param companyId El ID de la empresa a la que pertenecen estos usuarios
   */
  async processExcelFile(fileBuffer: Buffer, companyId: number) {
    // 1. Leer el buffer usando xlsx.read()
    const workbook = xlsx.read(fileBuffer, { type: 'buffer'});
    // 2. Extraer la primera hoja de cálculo
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    // 3. Convertir la hoja a formato JSON: xlsx.utils.sheet_to_json(...)
    const data: UserPg[] = xlsx.utils.sheet_to_json(sheet);
     
    // 4. Validar filas y construir el array de nuevos usuarios
    //    Recuerda generar contraseñas temporales y aplicar `mustChangePassword = true`
    const usersToCreate = data.map((row: any) => {
      console.log(row);
      return { 
        firstName: row['Primer Nombre'],
        secondName: row['Segundo Nombre'],
        firstLastName: row['Primer Apellido'],
        secondLastName: row['Segundo Apellido'],
        email: row['Correo'],
        role: row['Rol'] as 'owner' | 'jefe' | 'tecnico',
        telefono: row['Telefono'],
        companyId: companyId ,
        mustChangePassword: true,
        passwordHash: bcrypt.hashSync(this.generateTempPassword(), 10),
        isActive: row['Estado'] === 'activo' ? true : false,
        avatar: row['Avatar'],
        avatarPublicId: row['AvatarPublicId'],
      }
    });
    console.log(usersToCreate)
    
    // 5. Insertar en bloque (bulkCreate) en la base de datos usando UserPg
    try {

       const createdUsers = await userRepositoryPg.createBulkUsers(usersToCreate as UserPg[]);
       console.log('Usuarios creados:', createdUsers);
       return responseBuilder(
        'Usuarios creados exitosamente',
        createdUsers,
       );
       
    } catch (error: any) {
      console.log('Error al crear usuarios', error.message);
      return {
        success: false,
        message: "Error procesando el archivo" + error.message,
      }
    }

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
