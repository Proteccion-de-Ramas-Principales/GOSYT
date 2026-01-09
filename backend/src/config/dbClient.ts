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
            console.log("Entrando a conectarBaseDatos")
            await mongoose.connect(queryString, {
                maxPoolSize: 10,
                serverSelectionTimeoutMS: 5000,
                socketTimeoutMS: 45000,
            });
            console.log(" ✅ Conexion a la base de Datos exitosa");
        } catch (error) {
            console.error(' ❌ Error a la conexion base de Datos', error)
        }


    }

    async cerrandoBD() {
        try {
            await mongoose.disconnect();
            console.log(' ✅ Desconexión de la base de datos exitosa');
        } catch (error) {
            console.log('❌ Error desconectando la base de datos', error);
        }
    }
}
export default new dbClient();