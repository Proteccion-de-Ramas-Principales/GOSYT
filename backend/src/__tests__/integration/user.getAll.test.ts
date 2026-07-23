import request from 'supertest';
import express from 'express';
import { userController } from '../../controllers/user.controller';
import { userServicePg } from '../../services/postgreSQL/user.service';

// 1. Mockeamos el servicio de usuarios
jest.mock('../../services/postgreSQL/user.service', () => ({
  userServicePg: {
    getAllEmployees: jest.fn(),
  }
}));

// 2. Setup de Express (Mini servidor)
const app = express();
app.use(express.json());
// Nota: La ruta real puede recibir el ID en el parámetro. Simularemos la ruta:
app.get('/gosyt/users/company/:companyId', userController.getAllUserByCompany);


describe('User API Integration - Obtener todos los empleados', () => {

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('debería retornar código 200 y la lista de empleados de la empresa', async () => {
    // --- ARRANGE (Preparar) ---
    // Simulamos que el servicio retorna dos usuarios
    const mockEmployees = [
      { id: 1, firstName: 'Carlos', role: 'tecnico' },
      { id: 2, firstName: 'Ana', role: 'jefe' }
    ];
    (userServicePg.getAllEmployees as jest.Mock).mockResolvedValue({
      message: "Empleados obtenidos correctamente",
      user: mockEmployees,
    });

    const companyId = 1;

    // --- ACT (Actuar) ---
    // ¡TU TURNO!
    // Usa supertest (request(app).get(...)) para llamar a la ruta con el companyId.
    // Ejemplo: const response = await request(app).get(`/gosyt/users/all/${companyId}`);
    const response = await request(app)
      .get(`/gosyt/users/company/${companyId}`)
      .set('Authorization', `Bearer fdfsdfsdfmsdf`)
    // --- ASSERT (Afirmar) ---
    // ¡TU TURNO!
    // Usa expect() para comprobar que response.status sea 200.
    expect(response.status).toBe(200);
    // Comprueba que response.body.user tenga los mismos empleados (mockEmployees).
    expect(response.body.user).toEqual(mockEmployees);

  });

});
