
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { uploadImage, deleteImage } from '../cloudinay.js';
import UsuarioDemoModelo from '../models/usuario.demo.modelo.js';
import message from '../shemas/message.js';

class UsuarioDemoControllers {

    //Metodo controlador Registro de usuarios tanto jefe como tecnico
    async registrar(req, res) {
        try{
            // test que podemos desativar despues de subir a despliege
            console.log('Inicio registrar - req.body:', req.body);

            //Nomalizacion inicial 
            const emailNormalizado = (req.body.emailNormalizado || "").trim().toLowerCase();
            const confirmEmailNormalizado = (req.body.confirmEmail || "").trim().toLowerCase();

            //Desestructuracion del body
            const {nombre, apellido, cargo, telefono, confirmEmail, password, confirmPassword} = req.body;

            // vaidaciones basicas de entradas 
            if(!nombre || !apellido || !cargo || !telefono || !emailNormalizado || !confirmEmail || !password || !confirmPassword){
                console.log("Error Datos incompletos");
                return  res.status(400).json({message: "Faltan campos por llenar"})
            }

            // Validar si el email y password son pasados por confirmacion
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

            // validar si envian avatar
            let avatarUrl = null;
            let avatarPublicId = null;

            // Validaciones en el req de files
            if(req.files && req.files.avatarUrl){

                const archivo = req.files.avatarUrl;
                console.log("archivo", archivo)

                const filepath = archivo.tempFilePath || archivo.path;
                console.log("filepath", filepath)
                
                if(filepath){
                    const resultado = await uploadImage(filepath);
                    console.log("resultado del primer filepath", resultado)

                    if(resultado && resultado.secure_url){
                        avatarUrl = resultado.secure_url;
                        avatarPublicId = resultado.public_id;

                    }
                }
            } else if (req.file && req.file.path){
                // Caso alternativo si usamos multer y el archivo está en req.file 
                const resultado = await uploadImage(req.file.path)
                console.log("resultado del segundo else if", resultado)
                
                if(resultado && resultado.secure_url){
                        avatarUrl = resultado.secure_url;
                        avatarPublicId = resultado.public_id;
                }
            }
            
            // Agregamos avatarurl a usuario nuevo
            if(avatarUrl){
                usuarioNuevo.avatarUrl = avatarUrl;
            }
            //agragamos avatarPublicId a usuario nuevo
            if(avatarPublicId){
                usuarioNuevo.avatarPublicId = avatarPublicId;
            }
            
            // Todo sale bien, creamos el usuario en la  base de datos
            const crearUsuario = await UsuarioDemoModelo.create(usuarioNuevo);
            console.log("capturando datos a enviar", crearUsuario)


            // Generar el token }
            const token  = jwt.sign({id: crearUsuario._id}, process.env.TOKEN_SECRET, {expiresIn: "1h"})

            // respuestas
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

            //Buscar en la BD si el ususario existe
            const usuario = await UsuarioDemoModelo.login(email);
            console.log('Usuario encontrado:', usuario);
            
            //Respuesta  -> Validacion Si el usuario no fue encontrado
            if (!usuario) {
                console.log('Usuario no encontrado');
                return res.status(404).json({ message: 'Email or password Incorrect' });
            }

            //Comparar la contarseña ingresada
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
            
            //Desestructurando del req
            const {id} = req.params;
            const {nombre, apellido, cargo, telefono, emailNormalizado, password} = req.body;
            // Test
            console.log("datos recibidos del body: ", req.body)
            console.log("imagen recibida", req.files)
            
            //Validaciones si viene contraseña 
            if (typeof password == 'string' && password.trim() !="") {
                const hashedPassword = await bcrypt.hash(password, 10);
                req.body.password = hashedPassword;
                console.log('contraseña actualizada y encriptada: ', hashedPassword);
            }
            else{
                console.log("cayo aca no habia password:")
                delete req.body.password
            }

            // validar sin envian avatar
            let avatarUrl = null;
            let avatarPublicId = null;

            // Mantén el nombre consistente con el frontend (avatarUrl)
            if (req.files && req.files.avatarUrl) {
                const archivo = req.files.avatarUrl;
                const filepath = archivo.tempFilePath || archivo.path;
                console.log("ruta del avatar para subir:", filepath);
            
            if (filepath) {
                const resultado = await uploadImage(filepath);
                console.log("resultado de Cloudinary:", resultado);
                if (resultado && resultado.secure_url) {
                    avatarUrl = resultado.secure_url;
                    avatarPublicId = resultado.public_id;
                }
            }
            }
        
            let fieldsToUpdate = {};
            
            // Insertar los campos a la varibale fieldToUpdate
            if (nombre) fieldsToUpdate.nombre = nombre;
            if (apellido) fieldsToUpdate.apellido = apellido;
            if (cargo) fieldsToUpdate.cargo = cargo;
            if (telefono) fieldsToUpdate.telefono = telefono;
            if (emailNormalizado) fieldsToUpdate.emailNormalizado = emailNormalizado;
            if (password !== undefined) fieldsToUpdate.password = req.body.password;
            if (avatarUrl) fieldsToUpdate.avatarUrl = avatarUrl;
            if (avatarPublicId) fieldsToUpdate.avatarPublicId = avatarPublicId;
            
            //Respuesta si no viene nigun campo
            if(Object.keys(fieldsToUpdate).length === 0){
                return res.status(400).json({message: 'No se propocionaron campos para actualizar'})
            }
            
            //Enviando los datos a actualizar
            const datesToUodate = await UsuarioDemoModelo.actualizarPerfil(id, fieldsToUpdate);
            console.log('Perfil actualizado:', datesToUodate);
            return res.status(200).json({message: 'Perfil actualizado', datesToUodate});

        } catch (error){
            console.error('Error in udateProfile:' , error);
            res.status(500).json({message: 'Error in the server', error: error.message})
        }
    }
}

export default new UsuarioDemoControllers();