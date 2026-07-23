import mongoose from "mongoose"
import dotenv from "dotenv";
dotenv.config();




class dbClient {
    constructor() {
        this.conectarBaseDatos();
    }
    async conectarBaseDatos() {
        const userName = encodeURIComponent(process.env.USERDB || "");
        const password = encodeURIComponent(process.env.PASSWORDDB || "");
        const dbName = process.env.DB_NAME || "test";
        const dbHost = process.env.DB_HOST || "cluster0.pymn1.mongodb.net";
        const queryString = `mongodb+srv://${userName}:${password}@${dbHost}/${dbName}?retryWrites=true&w=majority&appName=Cluster0`;
        // this.client = new MongoClient(queryString );
        try {
            
            await mongoose.connect(queryString, {
                maxPoolSize: 10,
                serverSelectionTimeoutMS: 5000,
                socketTimeoutMS: 45000,
            });

            // Limpiar automáticamente el índice TTL viejo (createdAt_1) en MongoDB Atlas
            try {
                await mongoose.connection.collection('leads').dropIndex('createdAt_1');
                console.log('🧹 Índice TTL (createdAt_1) eliminado con éxito de MongoDB Atlas.');
            } catch (e) {
                // Si el índice ya fue eliminado, se ignora silenciosamente el error
            }
        
        } catch (error) {
            console.error(' ❌ Error a la conexion base de Datos', error)
        }


    }

    async cerrandoBD() {
        try {
            await mongoose.disconnect();
            
        } catch (error) {
            console.error('❌ Error desconectando la base de datos', error);
        }
    }
}
export default new dbClient();