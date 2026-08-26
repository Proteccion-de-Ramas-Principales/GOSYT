/**
 * Script para limpiar colecciones de MongoDB en desarrollo.
 * Uso: npx ts-node --transpile-only src/scripts/cleanMongo.ts
 * 
 * OPCIONES DISPONIBLES (descomenta la que necesites):
 */
import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

async function clean() {
    // Conectar (usa el mismo dbClient logic del proyecto)
    const uri = process.env.MONGO_URI
        || `mongodb+srv://${process.env.USERDB}:${process.env.PASSWORDDB}@${process.env.DB_HOST}/${process.env.DB_NAME}`;
 
    await mongoose.connect(uri);
    console.log('✅ Conectado a MongoDB');

    const db = mongoose.connection.db!;

    // ── ELIGE QUÉ BORRAR ──────────────────────────────────────

    // 1. Borrar UN lead por correo específico:
    // await db.collection('leads').deleteOne({ correo: 'correo@ejemplo.com' });
    // console.log('🗑️  Lead eliminado');

    // 2. Borrar TODOS los leads no verificados:
    // await db.collection('leads').deleteMany({ isVerified: false });
    // console.log('🗑️  Leads no verificados eliminados');

    // 3. Borrar TODOS los leads (¡Cuidado!):
    // await db.collection('leads').deleteMany({});
    // console.log('🗑️  Colección leads limpia');

    // 4. Ver todos los leads sin borrar nada (solo lectura):
    const leads = await db.collection('leads').find({}).toArray();
    console.log(`📋 Leads en la BD (${leads.length} total):`);
    leads.forEach(l => console.log(` - ${l.correo} | verificado: ${l.isVerified} | status: ${l.status}`));

    await mongoose.disconnect();
    console.log('🔌 Desconectado');
}

clean().catch(console.error);
