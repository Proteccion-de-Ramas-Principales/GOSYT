import mongoose from "mongoose"
import dotenv from "dotenv";
dotenv.config();




class dbClient {
    constructor() {
        this.conectarBaseDatos();
    }
    async conectarBaseDatos() {

        // ── Modo Híbrido: Docker Local (La Torre) vs. MongoDB Atlas (Producción) ──
        //
        // Si MONGO_URI está definida en el .env, la usamos directamente.
        //   Ejemplo desarrollo: MONGO_URI=mongodb://192.168.40.150:27017/gosyt_dev
        //
        // Si MONGO_URI NO está, construimos la URL de Atlas con las variables
        // individuales (USERDB, PASSWORDDB, DB_HOST, DB_NAME).
        //   Esto es lo que usa producción.

        let queryString: string;

        if (process.env.MONGO_URI) {
            // Desarrollo → Docker en La Torre
            queryString = process.env.MONGO_URI;
            console.log("usando la url:", queryString)
            console.log('ℹ️ MongoDB: Usando conexión local (MONGO_URI)');
        } else {
            // Producción → MongoDB Atlas
            const userName = encodeURIComponent(process.env.USERDB || "");
            const password = encodeURIComponent(process.env.PASSWORDDB || "");
            const dbName   = process.env.DB_NAME || "test";
            const dbHost   = process.env.DB_HOST || "cluster0.pymn1.mongodb.net";
            queryString = `mongodb+srv://${userName}:${password}@${dbHost}/${dbName}?retryWrites=true&w=majority&appName=Cluster0`;
            console.log('ℹ️ MongoDB: Usando MongoDB Atlas');
        }

        try {
            const isLocal = Boolean(process.env.MONGO_URI);

            await mongoose.connect(queryString, {
                maxPoolSize: 10,
                serverSelectionTimeoutMS: 30000,
                socketTimeoutMS: 45000,
                family: 4,
                directConnection: isLocal
            });

            // Limpiar automáticamente el índice TTL viejo (createdAt_1) en MongoDB Atlas
            try {
                await mongoose.connection.collection('leads').dropIndex('createdAt_1');
                console.log('🧹 Índice TTL (createdAt_1) eliminado con éxito.');
            } catch (e) {
                // Si el índice ya fue eliminado o no existe, se ignora silenciosamente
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