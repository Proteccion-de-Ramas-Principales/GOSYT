import { userServicePg } from '../../services/postgreSQL/user.service';
import { userRepositoryPg } from '../../repositories/postgreSQL/user.repository.pg';
import { subscriptionRepositoryPg } from '../../repositories/postgreSQL/subscription.repository.pg';

// Mockeamos los repositorios para no tocar la base de datos real
jest.mock('../../repositories/postgreSQL/user.repository.pg', () => ({
  userRepositoryPg: {
    getAllByCompany: jest.fn(),
    countUsersByCompany: jest.fn(),
    getUserByEmail: jest.fn(),
    createUser: jest.fn(),
  }
}));

jest.mock('../../repositories/postgreSQL/subscription.repository.pg', () => ({
  subscriptionRepositoryPg: {
    getSubscriptionByCompanyId: jest.fn(),
  }
}));

describe('UserService - createUserByOwnerOrAdmin', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deberia crear un usuario/empleado correctamente y retornar el usuario', async () => {
    const mockCompanyId = 1;
    const payload = {
      firstName: 'Juan',
      firstLastName: 'Perez',
      cedula: '1020304050',
      tipoDocumento: 'CC',
      email: 'juan@gmsil.com',
      password: 'password',
      role: 'tecnico',
      telefono: '123456789',
    };
    const mockUserResponse = {
      id: 1,
      firstName: 'Juan',
      firstLastName: 'Perez',
      cedula: '1020304050',
      tipoDocumento: 'CC',
      email: 'juan@gmsil.com',
      passwordHash: 'hashedPassword123!',
      role: 'tecnico',
      telefono: '123456789',
      companyId: 1,
      create: new Date(),
    };

    // Mockear suscripción activa
    (subscriptionRepositoryPg.getSubscriptionByCompanyId as jest.Mock).mockResolvedValue({
      plan: {
        name: 'Pro',
        maxUsers: 10,
      }
    });

    // Mockear conteo de usuarios menor al límite
    (userRepositoryPg.countUsersByCompany as jest.Mock).mockResolvedValue(5);

    // Mockear que el correo no esté registrado
    (userRepositoryPg.getUserByEmail as jest.Mock).mockResolvedValue(null);

    // Mockear creación del usuario
    (userRepositoryPg.createUser as jest.Mock).mockResolvedValue(mockUserResponse);

    const result = await userServicePg.createEmployee(payload, mockCompanyId, undefined);

    expect(result.data?.user).toEqual(mockUserResponse);
    expect(result.message).toBe("Usuario creado correctamente");
    expect(result.data?.accessToken).toBeDefined();
    expect(userRepositoryPg.createUser).toHaveBeenCalledWith(expect.objectContaining({
      email: 'juan@gmsil.com'
    }));
    expect(userRepositoryPg.createUser).toHaveBeenCalledTimes(1);
  });
});




describe('UserService - getAllEmployees', () => {

  beforeEach(() => {
    // Limpiamos los mocks antes de cada prueba
    jest.clearAllMocks();
  });

  it('debería retornar la lista de empleados si existen', async () => {
    // Arrange (Preparar)
    const companyId = 1;
    const mockEmployees = [
      { id: 1, firstName: 'Juan', role: 'tecnico' },
      { id: 2, firstName: 'Maria', role: 'jefe' }
    ];

    // Le decimos al mock qué devolver cuando lo llamen
    (userRepositoryPg.getAllByCompany as jest.Mock).mockResolvedValue(mockEmployees);

    // Act (Actuar)
    const result = await userServicePg.getAllEmployees(companyId);

    // Assert (Afirmar)
    expect(result.data?.user).toEqual(mockEmployees);
    expect(result.message).toBe("Empleados obtenidos correctamente");
    expect(userRepositoryPg.getAllByCompany).toHaveBeenCalledWith(companyId);
    expect(userRepositoryPg.getAllByCompany).toHaveBeenCalledTimes(1);
  });

  it('debería lanzar NotFound si no se encuentran empleados', async () => {
    // Arrange
    const companyId = 1;
    // Simulamos que la base de datos devuelve un array vacío
    (userRepositoryPg.getAllByCompany as jest.Mock).mockResolvedValue([]);

    // Act & Assert
    // Cuando probamos errores en funciones asíncronas en Jest, usamos .rejects.toThrow()
    await expect(userServicePg.getAllEmployees(companyId)).rejects.toThrow("No se encontraron empleados para esta empresa");
  });


});
