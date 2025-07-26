import UsuarioModelo from "../models/registre.usuarios.js";
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { uploadImage, deleteImage } from '../cloudinay.js';

class UsuarioControllers {
    async registrar(req, res) {
        console.log('Inicio registrar - req.body:', req.body);

        try {
            const { nombre, apellido, email, confirmEmail, password, confirmPassword, cargo, rol } = req.body;
            console.log('Datos recibidos:', req.body);

            // Validaciones básicas
            if (!nombre || !apellido || !email  || !confirmEmail || !password || !confirmPassword || !cargo || !rol) {
                console.log('Faltan datos necesarios');
                return res.status(400).json({ message: 'Faltan datos necesarios' });
            }
            if (password !== confirmPassword || email !== confirmEmail) { 
                console.log('Contraseña o Email no coinciden');
                return res.status(400).json({ message: 'Passwords or Email do not match' });
            }

            const hashedPassword = await bcrypt.hash(password, 10);
            console.log('Contraseña encriptada:', hashedPassword);

            if (rol !== 'jefe' && rol !== 'empleado') {
                console.log('Rol no válido:', rol);
                return res.status(400).json({ message: 'Rol no válido. Debe ser "jefe" o "empleado".' });
            }

            if (rol === 'jefe') {
                const jefeData = { nombre, apellido, email, password: hashedPassword, cargo, rol };
                const jefeCreado = await UsuarioModelo.create(jefeData);
                console.log('Jefe creado en la base de datos:', jefeCreado);

                // Generar token
                const token = jwt.sign({ id: jefeCreado._id }, process.env.TOKEN_SECRET, { expiresIn: '1h' });
                console.log('Token generado:', token);

                res.status(201).json({ jefe: jefeCreado, token });
            } else if (rol == 'empleado'){
                const empleadoData = {nombre, apellido, email, password: hashedPassword, cargo, rol};

                const empleadoCreado = await UsuarioModelo.create(empleadoData);
                console.log('Empleado creado en la base de datos:', empleadoCreado);

                // Generar token
                const token = jwt.sign({id: empleadoCreado._id}, process.env.TOKEN_SECRET, { expiresIn: '1h' });
                console.log('Token generado:', token);
                res.status(201).json({empleado: empleadoCreado, token});
            }
        } catch (error) {
            console.error('Error in registrar:', error);
            res.status(500).json({ message: 'Error en el servidor', error: error.message });
            
        }
        
    };

    async login(req,res){
        try {
            const {email, password} = req.body;
            console.log('Datos de login recibidos:', req.body);

            const usuario = await UsuarioModelo.login(email);
            console.log('Usuario encontrado:', usuario);

            if (!usuario) {
                console.log('Usuario no encontrado');
                return res.status(404).json({ message: 'Incorrect Email or password' });
            }
            const isMacth = await bcrypt.compare(password, usuario.password);
            console.log('Contraseña coincide:', isMacth);
            if (!isMacth) {
                console.log('Contraseña incorrecta');
                return res.status(404).json({ message: 'Incorrect Email or password' });
            }
            // Generar token
            const token = jwt.sign({ id: usuario._id }, process.env.TOKEN_SECRET, { expiresIn: '1h' });
            console.log('Token generado:', token);
            res.json({ token, rol: usuario.rol });
            
        } catch (error) {
            console.error('Error in login:', error);
            res.status(500).json({ message: 'Error en el servidor', error: error.message });
            
        }
    }
}

export default new UsuarioControllers();
// This code defines a controller for user registration and login, handling both 'jefe' and