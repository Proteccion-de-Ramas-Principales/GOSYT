import JefeModelo from '../models/jefe.js';
import { uploadImage, deleteImage } from '../cloudinay.js';
import fs from 'fs-extra'
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';


class JefeControllers{
    constructor(){

    }

    async create(req, res) {
    console.log('Inicio create - req.body:', req.body);

    try {
        // Verificar datos recibidos
        console.log('Datos recibidos:', req.body);
        const {nombre, apellido, cargo, email, confirmEmail, password, confirmPassword} = req.body;
    
        // Validaciones básicas
        if (!nombre || !apellido || !cargo || !email || !password || !confirmPassword || !confirmEmail) {
            console.log('Faltan datos necesarios');
            return res.status(400).json({ message: 'Faltan datos necesarios' });
        }
    
        console.log('Antes de validaciones de contraseñas y email');
        if (password !== confirmPassword || email !== confirmEmail){
            console.log('Contraseñas o emails no coinciden');
            return res.status(400).json({ message: 'Passwords or Email do not match' });
        }
    
        console.log('Antes de encriptar la contraseña');
        const hashedPassword = await bcrypt.hash(password, 10);
        console.log('Contraseña encriptada:', hashedPassword);
    
        const jefeData = {nombre, apellido, cargo, email, password: hashedPassword};
        console.log('Datos a guardar en DB:', jefeData);
    
        console.log('Antes de crear en la base de datos');
        const jefecreado = await JefeModelo.create(jefeData);
        console.log('Jefe creado en la base de datos:', jefecreado);
    
        // Generar token
        console.log('Antes de firmar token');
        const token = jwt.sign({id: jefecreado._id}, process.env.TOKEN_SECRET, { expiresIn: '1h' });
        console.log('Token generado:', token);
    
        // Enviar respuesta
        console.log('Antes de responder al cliente');
        res.status(201).json({jefe: jefecreado, token});
        console.log('Respuesta enviada correctamente');
    
    } catch (error) {
        console.error('Error en create:', error);
        // Asegúrate de que siempre envías respuesta
        if (!res.headersSent) {
            res.status(500).json({ message: 'Error en el servidor', error: error.message });
        }
    }
}
}


export default new JefeControllers();