import {Company, ICompany} from "../../models/mongoDB/company.model"




class CompanyRepository{
    //Crear empresa
    async createCompany (name: string): Promise<ICompany> {
        
        return await Company.create({name});
    }

    // Obtener empresa por id
    async getCompanyById(companyId: string): Promise<ICompany | null>{
        return await Company.findById(companyId);
    }

    // Buscar por nombre
    async getCompanyByName(name: string): Promise<ICompany | null>{
        return await Company.findOne({name});
    }

    //Obtener todas las empresas para un superAdmin
    async getAllCompany(){
        return await Company.find();
    }

    //Actualizar datos de una empresa
    async updateCompany(companyId: string, data: Partial<ICompany>): Promise<ICompany | null>{
        return await Company.findByIdAndUpdate(companyId, data, {new: true});
    }

    //Eliminar empresa
    async deleteCompany(companyId: string):Promise<ICompany | null>{
        return await Company.findByIdAndDelete(companyId);
    }
}

export default new CompanyRepository();
