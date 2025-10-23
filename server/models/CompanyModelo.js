import Company from "../shemas/Empresa.js"




class CompanyModelo{
    //Crear empresa
    async createCompany ({name}) {
        const company = new Company({name});
        return await company.save();
    }

    // Obtener empresa por id
    async getCompanyById(companyId){
        return await Company.findById(companyId);
    }

    // Buscar por nombre
    async getCompanyByName(name){
        return await Company.findOne({name});
    }

    //Obtener todas las empresas para un superAdmin
    async getAllCompany(){
        return await Company.find();
    }

    //Actualizar datos de una empresa
    async updateCompany(companyId, data){
        return await Company.findByIdAndUpdate(companyId, data, {new: true});
    }

    //Eliminar empresa
    async deleteCompany(companyId){
        return await Company.findByIdAndDelete(companyId);
    }
}

export default new CompanyModelo();
