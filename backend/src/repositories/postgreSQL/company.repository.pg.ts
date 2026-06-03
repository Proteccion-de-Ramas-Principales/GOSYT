import { Transaction } from "sequelize";
import { CompanyPg } from "../../models/postgreSQL/Company.pg";

//Repository para la tabla Companies. (PostgreSQL)
class CompanyRepositoryPg {
    // Crear una company
    async create (companyName: Partial<CompanyPg>, transaction?: Transaction){
        return await CompanyPg.create(companyName, { transaction});
    }
    // Buscar una company por su id
    async findById(id: number): Promise<CompanyPg | null> {

        return await CompanyPg.findByPk(id);
    }
    //Buscar una company por su nombre
    async findByName(name: string): Promise<CompanyPg | null> {
        return await CompanyPg.findOne({
            where: { companyName: name }
        });
    }
}
export const companyRepositoryPg = new CompanyRepositoryPg();


