
// Reglas:

// Solo se registra un administrador la primera vez.

// Cuando se crea un administrador, también se crea una nueva empresa.

// Los demás usuarios (jefe, técnico) serán creados desde el panel del admin.

// Cada usuario pertenece a una sola empresa (company).

import UserModelo from "../models/User.modelo.js";
import CompanyModelo from "../models/CompanyModelo.js";
import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt';



const generarToken = (id, role, company) => {
    return jwt.sign({id, company, role}, process.env.JWT_SECRET, {expiresIn: "7d"});
}

function esEmailValido(email){
  if (typeof email !== 'string') return false;
  // normalizar fuera de la validación: ya se hace antes de llamar
  // RegEx más estricto: permite algo@dominio.tld con TLD de 2+ chars
  const re = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;
  return re.test(email);
}

function normalizarEmail(email){
    return (email || '').trim().toLowerCase();
}

// Registro administrador (crea empresa y usuario admin)

export const registerAdmin = async (req, res) => {
    try{

        const{companyName, firstName, secondName, firstLastName, secondLastName, email, password} = req.body;
        console.log("recibiendo del body:", req.body )

        const lowercase = normalizarEmail(email);
        
        // validar campos
        if(!companyName || !firstName || !firstLastName || ! lowercase || !password) return res.status(400).json({message: "Faltan campos por llenar."});
        // validacion de email
        if(!esEmailValido(lowercase)) return res.status(400).json({message: "Email no valido."});
    
        // validacion longitu de password
        if(password.length < 6) return res.status(400).json({message: "Contraseña debe tener mas de 6 caracteres"});
    
        // validacion si nombre de empresa ya existe en la base de datos
        const existeCompany = await CompanyModelo.getCompanyByName(companyName);
        if(existeCompany) return res.status(400).json({message: "Ya existe una empresa con ese nombre"});
        
        // Validacion si email ya se encuentra registrada
        const existeEmail  = await UserModelo.getUserByEmail(lowercase);
        if(existeEmail) return res.status(400).json({message: "Correo electronico ya se encuentra en la base de datos"});  
        
        // hashead el password
        const hasheadPassword = await bcrypt.hash(password, 10);

        //Creacion de los datos de usuario admin
        const userData = {
            firstName, 
            firstLastName,
            email: lowercase, 
            password: hasheadPassword, 
            role: "admin"}

        // si viene segundo nombre y apellido ingresarlos  a la base de datos
        if(secondName) userData.secondName = secondName;
        if(secondLastName) userData.secondLastName = secondLastName;
        
        console.log("data antes de enviar:", userData)

        let company = [] ;     
        // Crear empresa si los demas datos salen bien 
        if(userData.firstName && userData.email && userData.password){
            company = await CompanyModelo.createCompany({name: companyName});
            userData.company = company._id;
            console.log("creando company:", company)
        };

        const data = await UserModelo.createUser(userData);

        console.log("Creando Usuario", data)

        const token = generarToken(data._id, data.role, data.company)

        return res.status(201).json({
            message: "Administrador y empresa creados correctamente",
            company,
            data,
            token,
        });
    }catch(err){
        console.log("Error con el servidor", err);
        return res.status(500).json({message: "Error en el servidor", err});
    }
}


export const login = async (req, res) => {

    try {

        const {email, password} = req.body;

        // Normalizar email 
        const lowercase = normalizarEmail(email);

        // validaciones campos vacios
        if (!lowercase || ! password) return res.status(400).json({message: "Faltan campos por llenar."});

        // Buscar si usuario se encuentra en la BD
        const userExists = await UserModelo.getUserByEmail(lowercase);
        if(!userExists) return res.status(400).json({message: "Email or Passwor Incorrect"});

        // comparar las contreñas 
        const passwordIsEqual = await bcrypt.compare(password, userExists.password);
        if(!passwordIsEqual) return res.status(400).json({message: "Email or Password Incorrect"});

        // Genear Token 
        const token =  jwt.sign({id: userExists._id}, process.env.JWT_SECRET, {expiresIn: "2h"});

        return res.status(201).json({token,  user: userExists });

    }catch(err){
        return res.status(500).json({message: "Error: Error de servidor", err});
    };

};


// Crear usuario jefe,tecnico solo lo podra hacer el rol de Admin
export const createUser = async (req, res) => {
    try{

        const {name, email, password, role} = req.body;
        const companyId = req.user.company;

        if(req.user.role !== "admin"){
            return res.status(403).json({message: "Solo el administrador puede crear usuarios"});
        }


        const user = await UserModelo.createUser({
            companyId,
            name,
            email,
            password,
            role,
        });

        res.status(201).json({message:"Usuario creado correctamente", user});
    }catch(err){
        res.status(5000).json({message: "Error: error de servidor", err})
    }
}

export const updateUser = async (req, res) => {
    try {

        const {id} = req.params;    
        const { 
            nameCompany, 
            firstName, 
            secondName, 
            firstLastName, 
            secondLastName,
            role,
            email,
            phoneNumber,
            countryCode,
            password,
        } = req.body;

        // validar si la  contraseña se va actualizar
        

        
    } catch (error) {
        return res.status(500).json({message: "Error de servidor"})
        
    }
}


// import bcrypt from 'bcrypt';
// import jwt from 'jsonwebtoken';
// import { uploadImage, deleteImage } from '../cloudinay.js';
// import UsuarioDemoModelo from '../models/usuario.demo.modelo.js';
// import {validationResult} from 'express-validator'
// import message from '../shemas/message.js';

// class UsuarioDemoControllers {

//     //Metodo controlador Registro de usuarios tanto jefe como tecnico
//     async registrar(req, res) {
//         try{
//             // test que podemos desativar despues de subir a despliege
//             console.log('Inicio registrar - req.body:', req.body);

//             //Nomalizacion de emails
//             const emailNormalizado = (req.body.emailNormalizado || "").trim().toLowerCase();
//             const confirmEmailNormalizado = (req.body.confirmEmail || "").trim().toLowerCase();

//             //Desestructuracion del body
//             const {
//                 nombreUno, 
//                 nombreDos, 
//                 apellidoUno, 
//                 apellidoDos, 
//                 cargo, 
//                 codigoPais, 
//                 telefono, 
//                 confirmEmail, 
//                 password, 
//                 confirmPassword
//             } = req.body;

//             // vaidaciones basicas de entradas (reglas claras)
//             //Regla actual: nombreuno y apellido uno son obligatorios
//             // (nombreDos y apellidoDos pueden enviarse o no)
//             if(!nombreUno || !apellidoUno ||  !emailNormalizado || !confirmEmail || !password || !confirmPassword){
//                 console.log("Error Datos incompletos");
//                 return  res.status(400).json({message: "Faltan campos por llenar"})
//             }

//             // Validar si el email y password son pasados por confirmacion
//             if(password != confirmPassword || emailNormalizado != confirmEmailNormalizado){
//                 console.log("password or email do not match")
//                 return res.status(400).json({message: "Password or email do not match"})
//             }

//             // Validar si el cargo que envian es jefe/tecnico
//             if(cargo != "jefe" && cargo != "tecnico"){
//                 console.log("Cargo no valido. debe ser jefe/tecnico");
//                 return res.status(400).json({message: "Cargo no valido. debe ser jefe/tecnico"});
//             }

//             // Validar si el usuario ya existe/ esta registrado con el mismo email pasando emailNormalizado
//             const usuarioRegistrado = await UsuarioDemoModelo.buscarUsuario(emailNormalizado);
//             if(usuarioRegistrado){
//                 console.log("Usuario/Email ya se encuentra registrado", usuarioRegistrado);
//                 return res.status(400).json({message: "Usuario/Email ya se encuentra registrado"});
//             }

//             // encriptar contraseña 
//             const hashedPassword = await bcrypt.hash(password, 10);

//             // crear usuario nuevo (campos obligatorios)
//             const usuarioNuevo = {
//                 nombreUno,
//                 apellidoUno,
//                 cargo,
//                 codigoPais,
//                 telefono,
//                 emailNormalizado: emailNormalizado,
//                 password: hashedPassword
//             };

//             // agregar campos opcionale
//             if (nombreDos)  usuarioNuevo.nombreDos = nombreDos;
//             if (apellidoDos) usuarioNuevo.apellidoDos = apellidoDos;
            

//             // Manejo de vatar si llega
//             let avatarUrl = null;
//             let avatarPublicId = null;

//             const procesarAvatar = async (archivoPath) => {
//                 try{
//                     const resultado = await uploadImage(archivoPath);
//                     if(resultado?.secure_url){
//                         avatarUrl = resultado.secure_url;
//                         avatarPublicId = resultado.public_id;

//                     } else {
//                         console.warn("Subida de avatar termino sin URL segura.");
//                     }
//                 }catch(err){
//                     //No rompera el flujo solo muestra el error 
//                     console.log("Error al subir avatar:", err);
//                 }
                
//             };

//             // form-data: buscando en con req.files.avatarUrl o req.file.path
//             if(req.files?.avatarUrl){

//                 const archivo = req.files.avatarUrl;
//                 console.log("archivo", archivo);
//                 const filepath = archivo.tempFilePath || archivo.path;
//                 console.log("filepath", filepath);
//                 if (filepath) await procesarAvatar(filepath);
            
//             } else if (req.file?.path){
//                 // Caso alternativo si usamos multer y el archivo está en req.file 
//                 await procesarAvatar(req.file.path);
//             }
            
//             // Agregamos avatarurl a usuario nuevo
//             if(avatarUrl) usuarioNuevo.avatarUrl = avatarUrl;     
//             //agragamos avatarPublicId a usuario nuevo
//             if(avatarPublicId) usuarioNuevo.avatarPublicId = avatarPublicId;
            
//             // Todo sale bien, creamos el usuario en la  base de datos
//             const crearUsuario = await UsuarioDemoModelo.create(usuarioNuevo);
//             console.log("capturando datos a enviar", crearUsuario);


//             // Generar el token }
//             const token  = jwt.sign({id: crearUsuario._id}, process.env.TOKEN_SECRET, {expiresIn: "1h"});

//             // respuestas
//             const mensaje = cargo == "jefe" ? "Jefe creado" : "Tecnico creado";
//             console.log("mensaje:", mensaje);
//             return res.status(201).json({message: mensaje, token});
//         } catch (err) {
//             console.log("Error con el servidor", err);
//             return res.status(500).json({message: "Error en el servidor", err});
//         }
//     };


//     // Metodo controlador login de ususarios demo tanto jefe como tecnico
//     async login(req,res){
//         try {
//             const {email, password} = req.body;
//             console.log('Datos de login recibidos:', req.body);

//             //Buscar en la BD si el ususario existe
//             const usuario = await UsuarioDemoModelo.login(email);
//             console.log('Usuario encontrado:', usuario);
            
//             //Respuesta  -> Validacion Si el usuario no fue encontrado
//             if (!usuario) {
//                 console.log('Usuario no encontrado');
//                 return res.status(404).json({ message: 'Email or password Incorrect' });
//             }

//             //Comparar la contarseña ingresada
//             const isMacth = await bcrypt.compare(password, usuario.password);
//             console.log('Contraseña coincide:', isMacth);
//             if (!isMacth ) {
//                 console.log('Contraseña incorrecta');
//                 return res.status(404).json({ message: 'Incorrect Email or password' });
//             }
//             // Generar token
//             const token = jwt.sign({ id: usuario._id }, process.env.TOKEN_SECRET, { expiresIn: '1h' });
//             console.log('Token generado:', token);
//             res.json({ token, usuario: usuario });
            
//         } catch (error) {
//             console.error('Error in login:', error);
//             res.status(500).json({ message: 'Error en el servidor', error: error.message });
            
//         }
//     }

//     // Metodo controlador para actualizar perfil de usuario demo tanto jefe como tecnico
//     async updateProfile(req, res) {
//         try{
            
//             //Desestructurando del req
//             const {id} = req.params;
//             const {nombreUno, nombreDos, apellidoUno, apellidoDos, cargo, codigoPais, telefono, emailNormalizado, password} = req.body;
//             // Test
//             console.log("datos recibidos del body: ", req.body)
//             console.log("imagen recibida", req.files)
            
//             //Validaciones si viene contraseña 
//             if (typeof password == 'string' && password.trim() !="") {
//                 const hashedPassword = await bcrypt.hash(password, 10);
//                 req.body.password = hashedPassword;
//                 console.log('contraseña actualizada y encriptada: ', hashedPassword);
//             }
//             else{
//                 console.log("cayo aca no habia password:")
//                 delete req.body.password
//             }

//             // validar sin envian avatar
//             let avatarUrl = null;
//             let avatarPublicId = null;

//             // Mantén el nombre consistente con el frontend (avatarUrl)
//             if (req.files && req.files.avatarUrl) {
//                 const archivo = req.files.avatarUrl;
//                 const filepath = archivo.tempFilePath || archivo.path;
//                 console.log("ruta del avatar para subir:", filepath);
            
//             if (filepath) {
//                 const resultado = await uploadImage(filepath);
//                 console.log("resultado de Cloudinary:", resultado);
//                 if (resultado && resultado.secure_url) {
//                     avatarUrl = resultado.secure_url;
//                     avatarPublicId = resultado.public_id;
//                 }
//             }
//             }
        
//             let fieldsToUpdate = {};
            
//             // Insertar los campos a la varibale fieldToUpdate
//             if (nombreUno) fieldsToUpdate.nombreUno = nombreUno;
//             if (nombreDos) fieldsToUpdate.nombreDos = nombreDos;
//             if (apellidoUno) fieldsToUpdate.apellidoUno = apellidoUno;
//             if (apellidoDos) fieldsToUpdate.apellidoDos = apellidoDos;
//             if (cargo) fieldsToUpdate.cargo = cargo;
//             if (codigoPais) fieldsToUpdate.codigoPais = codigoPais;
//             if (telefono) fieldsToUpdate.telefono = telefono;
//             if (emailNormalizado) fieldsToUpdate.emailNormalizado = emailNormalizado;
//             if (password !== undefined) fieldsToUpdate.password = req.body.password;
//             if (avatarUrl) fieldsToUpdate.avatarUrl = avatarUrl;
//             if (avatarPublicId) fieldsToUpdate.avatarPublicId = avatarPublicId;
            
//             //Respuesta si no viene nigun campo
//             if(Object.keys(fieldsToUpdate).length === 0){
//                 return res.status(400).json({message: 'No se propocionaron campos para actualizar'})
//             }
            
//             //Enviando los datos a actualizar
//             const datesToUodate = await UsuarioDemoModelo.actualizarPerfil(id, fieldsToUpdate);
//             console.log('Perfil actualizado:', datesToUodate);
//             return res.status(200).json({message: 'Perfil actualizado', datesToUodate});

//         } catch (error){
//             console.error('Error in udateProfile:' , error);
//             res.status(500).json({message: 'Error in the server', error: error.message})
//         }
//     }
// }

// export default new UsuarioDemoControllers();