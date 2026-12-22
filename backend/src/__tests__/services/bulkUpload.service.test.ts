import ExcelJS from "exceljs";
import { BulkUploadService } from "../../services/postgreSQL/bulkUpload.service";
import { subscriptionRepositoryPg } from "../../repositories/postgreSQL/subscription.repository.pg";
import { userRepositoryPg } from "../../repositories/postgreSQL/user.repository.pg";

jest.mock("../../repositories/postgreSQL/subscription.repository.pg", () => ({
    subscriptionRepositoryPg: {
        getSubscriptionByCompanyId: jest.fn(),
    },
}));

jest.mock("../../repositories/postgreSQL/user.repository.pg", () => ({
    userRepositoryPg: {
        countUsersByCompany: jest.fn(),
        getAllByCompany: jest.fn(),
        createBulkUsers: jest.fn(),
    },
}));

describe("BulkUploadService — Migración a ExcelJS", () => {
    const service = new BulkUploadService();

    beforeEach(() => {
        jest.clearAllMocks();
        (subscriptionRepositoryPg.getSubscriptionByCompanyId as jest.Mock).mockResolvedValue({
            plan: { name: "Profesional", maxUsers: 20 },
        });
        (userRepositoryPg.countUsersByCompany as jest.Mock).mockResolvedValue(2);
        (userRepositoryPg.getAllByCompany as jest.Mock).mockResolvedValue([]);
        (userRepositoryPg.createBulkUsers as jest.Mock).mockImplementation(async (users) => users);
    });

    it("procesa un archivo .xlsx generado con ExcelJS y crea los usuarios nuevos", async () => {
        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet("Empleados");
        sheet.addRow([
            "Primer Nombre",
            "Primer Apellido",
            "Cedula",
            "Tipo Documento",
            "Correo",
            "Rol",
            "Telefono",
            "Estado",
        ]);
        sheet.addRow([
            "Laura",
            "Gomez",
            "10203040",
            "CC",
            "laura@empresa.com",
            "Tecnico",
            "3001112233",
            "activo",
        ]);

        const arrayBuffer = await workbook.xlsx.writeBuffer();
        const buffer = Buffer.from(arrayBuffer);

        const result = await service.processExcelFile(buffer, 5);

        expect(result.success).toBe(true);
        expect(userRepositoryPg.createBulkUsers).toHaveBeenCalledWith(
            expect.arrayContaining([
                expect.objectContaining({
                    firstName: "Laura",
                    firstLastName: "Gomez",
                    email: "laura@empresa.com",
                    role: "tecnico",
                    companyId: 5,
                    isActive: true,
                }),
            ])
        );
    });

    it("procesa un archivo .csv correctamente sin depender de xlsx", async () => {
        const csvContent =
            "Primer Nombre,Primer Apellido,Correo,Rol,Estado\n" +
            "Pedro,Perez,pedro@empresa.com,Jefe,activo\n";
        const buffer = Buffer.from(csvContent, "utf-8");

        const result = await service.processExcelFile(buffer, 5);

        expect(result.success).toBe(true);
        expect(userRepositoryPg.createBulkUsers).toHaveBeenCalledWith(
            expect.arrayContaining([
                expect.objectContaining({
                    firstName: "Pedro",
                    email: "pedro@empresa.com",
                    role: "jefe",
                    companyId: 5,
                }),
            ])
        );
    });
});
