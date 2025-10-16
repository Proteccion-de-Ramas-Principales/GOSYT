
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { uploadImage, deleteImage } from '../cloudinay.js';
import { json } from 'express';
import UsuarioDemoModelo from '../models/usuario.demo.modelo.js';

class UsuarioDemoControllers {

    //Metodo controlador Registro de usuasrios tanto jefe como tecnico
    async registrar(req, res) {
        try{
            console.log('Inicio registrar - req.body:', req.body);
            //Nomalizacion inicial 
            const emailNormalizado = (req.body.emailNormalizado || "").trim().toLowerCase();
            const confirmEmailNormalizado = (req.body.confirmEmail || "").trim().toLowerCase();
            const {nombre, apellido, cargo, telefono, confirmEmail, password, confirmPassword} = req.body;

            // vaidaciones basicas de entradas 
            if(!nombre || !apellido || !cargo || !telefono || !emailNormalizado || !confirmEmail || !password || !confirmPassword){
                console.log("Error Datos incompletos");
                return  res.status(400).json({message: "Faltan campos por llenar"})
            }

            // Validar si el email y password son son pasados por confirmacion
            if(password != confirmPassword || emailNormalizado != confirmEmailNormalizado){
                console.log("password or email do not match")
                return res.status(400).json({message: "Password or email do not match"})
            }

            // Validar si el cargo que envian es jefe/tecnico
            if(cargo != "jefe" && cargo != "tecnico"){
                console.log("Cargo no valido. debe ser jefe/tecnico")
                return res.status(400).json({message: "Cargo no valido. debe ser jefe/tecnico"})
            }

            // Validar si el usuario ya existe/ esta registrado con el mismo email pasando emailNormalizado
            const usuarioRegistrado = await UsuarioDemoModelo.buscarUsuario(emailNormalizado);
            if(usuarioRegistrado){
                console.log("Usuario/Email ya se encuentra registrado", usuarioRegistrado)
                return res.status(400).json({message: "Usuario/Email ya se encuentra registrado"})
            }

            // encriptar contraseña 
            const hashedPassword = await bcrypt.hash(password, 10);

            // crear usuario nuevo
            const usuarioNuevo = {
                nombre,
                apellido,
                cargo,
                telefono,
                emailNormalizado: emailNormalizado,
                password: hashedPassword
            }
            const crearUsuario = await UsuarioDemoModelo.create(usuarioNuevo);
            console.log("capturando datos a enviar", crearUsuario)


            // Generar el token }
            const token  = jwt.sign({id: crearUsuario._id}, process.env.TOKEN_SECRET, {expiresIn: "1h"})

            // respuesta 
            if(cargo == "jefe"){
                console.log("Jefe: jefe creado ")
                return res.status(201).json({message: "Jefe creado", token})
            } else {
                console.log("Tecnico: tecnico creado")
                return res.status(201).json({message: "Tecnico creado", token})
            }
        } catch (err) {
            console.log("Error con el servidor", err)
            return res.status(500).json({message: "Error en el servidor", err})
        }
    };
    // Metodo controlador login de ususarios demo tanto jefe como tecnico
    async login(req,res){
        try {
            const {email, password} = req.body;
            console.log('Datos de login recibidos:', req.body);

            const usuario = await UsuarioDemoModelo.login(email);
            console.log('Usuario encontrado:', usuario);

            if (!usuario) {
                console.log('Usuario no encontrado');
                return res.status(404).json({ message: 'Email or password Incorrect' });
            }
            const isMacth = await bcrypt.compare(password, usuario.password);
            console.log('Contraseña coincide:', isMacth);
            if (!isMacth ) {
                console.log('Contraseña incorrecta');
                return res.status(404).json({ message: 'Incorrect Email or password' });
            }
            // Generar token
            const token = jwt.sign({ id: usuario._id }, process.env.TOKEN_SECRET, { expiresIn: '1h' });
            console.log('Token generado:', token);
            res.json({ token, usuario: usuario });
            
        } catch (error) {
            console.error('Error in login:', error);
            res.status(500).json({ message: 'Error en el servidor', error: error.message });
            
        }
    }

    // Metodo controlador para actualizar perfil de ususario demo tanto jefe como tecnico
    async updateProfile(req, res) {
        try{
            const {id} = req.params;

            const {nombre, apellido, cargo, telefono, emailNormalizado, password} = req.body;
            console.log("datos recibidos del body: ", req.body)

            if (typeof password == 'string' && password.trim() !="") {
                const hashedPassword = await bcrypt.hash(password, 10);
                req.body.password = hashedPassword;
                console.log('contraseña actualizada y encriptada: ', hashedPassword);
            }
            else{
                console.log("cayo aca no habia password:")
                delete req.body.password
            }

            if(nombre || apellido || cargo || telefono || emailNormalizado || password ){
                const datesToUodate = await UsuarioDemoModelo.actualizarPerfil(id, req.body);
                console.log('Perfil actualizado:', datesToUodate);
                return res.status(200).json({message: 'Perfil actualizado', datesToUodate});

                
            }


            console.log('Inicio updateProfile -req.body', req.body)
        } catch (error){
            console.error('Error in udateProfile:' , error);
            res.status(500).json({message: 'Error in the server', error: error.message})
        }
    }
}

export default new UsuarioDemoControllers();
// This code defines a controller for user registration and login, handling both 'jefe' and