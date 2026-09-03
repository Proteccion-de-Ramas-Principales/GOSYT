import request from 'supertest';
import express from 'express';
// Note el casing: auth.Controller para evitar problemas en Windows/Linux
import { authController } from '../../controllers/auth.Controller';
import authService from '../../services/postgreSQL/auth.service';
import { errorHandler } from '../../utils/errorHandler';
import AppError from '../../utils/AppError';

// Mockeamos el servicio de auth para no tocar la BD real durante la prueba de la API
jest.mock('../../services/postgreSQL/auth.service', () => ({
  __esModule: true,
  default: {
    login: jest.fn(),
  }
}));

// Setup de Express para probar el controlador
const app = express();
app.use(express.json());
app.post('/gosyt/login', authController.login);
app.use(errorHandler);

describe('Auth Login API Integration', () => {

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('debería retornar 200 y el token si el login es exitoso', async () => {
    // Arrange
    const mockResponse = {
      success: true,
      message: "Inicio de sesión exitoso",
      data: {
        user: { 
          id: 1, 
          email: "test@gosyt.com" 
        },
        accessToken: "fake-jwt-token",
        refreshToken: "fake-jwt-refresh-token", // si pasa a produccion se elimina
        company:{
          id: 1,
          companyName:"Test-Demo-Co"
        },
        subscription:{
          id:1
        }
      }
    };
    (authService.login as jest.Mock).mockResolvedValue(mockResponse);

    const payload = {
      email: "owner@gosyt.com",
      password: "Password123"
    };

    // Act
    const response = await request(app)
      .post('/gosyt/login')
      .send(payload)
      .set('Content-Type', 'application/json');

    // Assert
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe("Inicio de sesión exitoso");
    expect(response.body.data.accessToken).toBe("fake-jwt-token");
    expect(response.body.data.company).toBeDefined();
    expect(response.body.data.company.id).toBe(1);
    expect(response.body.data.company.companyName).toBe("Test-Demo-Co");
    expect(response.body.data.subscription).toBeDefined();
    expect(response.body.data.subscription.id).toBe(1);
    expect(authService.login).toHaveBeenCalledWith(payload);
    expect(response.header['set-cookie'][0]).toContain("refreshToken"); //si pasa el refres fue eliminado despues de enviar a cookies
  });

  it('debería retornar 400 si faltan credenciales', async () => {
    // Arrange: AppError('mensaje', codigo) según httpError.ts
    (authService.login as jest.Mock).mockRejectedValue(new AppError("Faltan credenciales", 400));

    // Act
    const response = await request(app)
      .post('/gosyt/login')
      .send({ email: "test@gosyt.com" }) // Sin contraseña
      .set('Content-Type', 'application/json');

    // Assert
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("Faltan credenciales");
  });

});
