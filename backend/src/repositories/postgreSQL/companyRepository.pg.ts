import { CompanyPg } from "../../models/postgreSQL/Company.pg";

class CompanyRepositoryPg {
    async findById(id:number): Promise<CompanyPg | null> {

        return await CompanyPg.findByPk(id);
    }
}

const companyRepositoryPg = new CompanyRepositoryPg();
export default companyRepositoryPg;

