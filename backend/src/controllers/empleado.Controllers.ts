
// import OrdenesTareasModelo from '../repositories/ordenes.tareas.js';
// import { uploadImage, deleteImage } from '../cloudinay';
// import UsuarioDemoModelo from '../repositories/UserRepository.js';
// import fs from 'fs-extra'
// import bcrypt from 'bcrypt';
// import jwt from 'jsonwebtoken';



// class EmpleadoController{
//     constructor(){

//     }

//     async create(req, res){
//         try{
//             const {nombre, apellido, email, confirmEmail, empleado, password, confirmPassword} = req.body;
//             console.log('Request body', req.body);

//             if(password !== confirmPassword || email !== confirmEmail){
//                 return res.status(400).json({message: 'Passwords or Email do not match'})};

//             // Encriptar la contraseña
//             const hashedPassword = await bcrypt.hash(password, 10); 
//             const empleadoData = {nombre, apellido,  email, empleado, password: hashedPassword};
//             const empleadoCreado = await UsuarioDemoModelo.create(empleadoData);
            

//             //Generar token
//             const token = jwt.sign({id: empleadoCreado._id}, process.env.TOKEN_SECRET, {
//                 expiresIn: '1h'});

//             // if(req.files?.image){
//             //     const result =  await uploadImage(req.files.image.tempFilePath);
//             //     empleadoCreado.image ={
//             //     public_id : result.public_id,
//             //     secure_url: result.secure_url
//             //     }
//             //     await empleadoCreado.save();
//             //    await fs.remove(req.files.image.tempFilePath); // eliminar archivos del local cuando se sube a clodinary
//             // }
            
//             res.status(201).json({empleado: empleadoCreado, token});

//         }catch(error){
//             console.log(error);
//             res.status(500).json({message: 'Error creating empleado', error})
//         }
//     };

//     async login(req, res){
//         try{
//             const {email, password} = req.body;
//             const empleado = await EmpleadoModelo.login(email);
//             console.log('Empleado', empleado);
//             if (!empleado){
//                 return res.status(404).json({message: 'Incorrect Email or passsword'});
//             }

//             const isMacth = await bcrypt.compare(password, empleado.password);
//             console.log('isMacth', isMacth);
//             if(!isMacth){
//                 return res.status(404).json({message: 'Incorrect Email or passsword'});
//             }
//             //Generar token
//             const token = jwt.sign({id: empleado._id}, process.env.TOKEN_SECRET, {
//                 expiresIn: '1h'
//             });

//             res.json({token})
            

//         } catch(error){
//             console.log('error during login', error);
//             res.status(500).json({message: 'Error logging in', error});
//         }

//     }

//     async getPerfil(req, res){
//         try{
            
//             const empleadoId = req.usuario.id; // esta es la forma de obtener el id del usuario que se encuentra en el token
//             console.log('Request user', empleadoId);
//             const empleado = await UsuarioModelo.buscarPerfil(empleadoId);
//             console.log('empleado', empleado);
//             if(!empleado) return res.status(404).json({message: 'empleado no encontrado'});
//             res.json(empleado);

//         } catch(err){
//             console.log(err)
//             res.status(500).json({message: 'Error al obtener el perfil'})
//         }
//     }

//     async update(req, res){
//         try{
//             console.log('Request files', req.files);
//             const {id} = req.params;
//             const {nombre, apellido, edad} = req.body;
//             const updates = {nombre, apellido, edad};
//             console.log('UPDATES',updates);
//             const empleado = await EmpleadoModelo.update(id, updates, {new:true, runValidators:true});
//             if (!empleado){
//                 return res.status(404).json({message: 'Empleado not found'});
//             };

//             if(req.files && req.files.image){
//                 console.log('archivo recibido', req.files.image);
//                 const tempFilePath = req.files.image.tempFilePath;
//                 console.log('tempFilePath', tempFilePath);

//                 if(!tempFilePath){
//                     console.error('tempFilePath no existe');
//                     return res.status(400).json({message: 'tempFilePath no existe'});
//                 }

//                 try{
//                     const result = await uploadImage(req.files.image.tempFilePath);
//                     empleado.image = {
//                         public_id: result.public_id,
//                         secure_url: result.secure_url
//                     }
//                     await empleado.save();
//                     if(req.files?.image?.tempFilePath){
//                         await fs.unlink(req.files.image.tempFilePath);// eliminar archivos del local cuando se sube a clodinary
//                     }else{
//                         console.error('Error: tempFilePath no existe');
//                     }
                    
//                 } catch(uploadError){
//                     console.log('error uploading image', uploadError);
//                     return res.status(500).json({message: 'Error uploading image', uploadError});
//                 }
//             } 
//                 res.status(200).json(empleado);
//         }catch(error){
//             console.log('error during update', error);
//             res.status(500).json({message: 'Error updating Empleado', error});  
//         }
//     };

//     async delete(req, res){
//         try{
//             const {id} = req.params;
//             const data = await EmpleadoModelo.delete(id);
//             if(!data){
//                 return res.status(404).json({message: 'Empleado not found'})
//             }
            
//             if(data.image?.public_id){
//                 await deleteImage(data.image.public_id);
//             }
//             res.status(201).json({message: 'Empleado deleted succesfully'});
//         }catch(error){
//             res.status(500).json({message: 'Error deleting Empleado', error});
//         }
//     };

//     async getAll(req, res){
//         try{
//             const data = await EmpleadoModelo.getAll(req.body);
//             // orden de obtencion de datos 
//             const formttedData = data.map(empleado => ({
//                 _id: empleado._id,
//                 nombre: empleado.nombre,
//                 apellido: empleado.apellido,
//                 edad: empleado.edad,
//                 image: empleado.image,
//                 createdAt: empleado.createdAt, // Agregamos createdAt si es necesario  
//                 updatedAt: empleado.updatedAt, // Agregamos updatedAt si es necesario  
//                 __v: empleado.__v
//             }))
//              res.status(200).json(formttedData);
//         }catch(error){
//             res.status(500).json({message: 'Error finding empleado', error});
//         }
//     };

//     async getFilter(req, res){
//         try{
//             const {nombre} = req.params;
//             const data = await EmpleadoModelo.getFilter(nombre);

//             if(data.length == 0 || !data){
//                 console.log('No empleado found');
//                 return res.status(404).json({message:'No empleado found'});
//             }
//             res.status(200).json(data);

//         }catch(error){
//             res.status(500).json({message: 'Error finding Empleado', error});
//         }
//     };

//     async getOne(req, res){
//         try{
//             const id = req.params.id;
//             const data = await EmpleadoModelo.getOne(id);
//             if(!data){
//                 return res.status(404).json({message: 'Empleado not found'})
//             }
//             res.status(200).json(data);
//         }catch(error){
//             res.status(500).json({message: 'Error finding Empleado', error});
//         }
//     };

//     // metodo obtener ordenes de tarea por empleado el empleado es el que va consultar las ordenes de tarea
//     async getOrdenesTareas(req,res){
//         try {
//             const {email} = req.params;
//             console.log('Empleado ID:', email);

//             if (!email) {
//                 console.error('Empleado ID is not valid:', email);
//                 return res.status(400).json({message: 'Empleado ID is not valid'});
                
//             }
            
//             const data = await OrdenesTareasModelo.findByEmpleado(email);
            
//             if(!data || data.length === 0){
//                 console.log('No hay ordenes de tarea encontradas para el empleado:', email);
//                 return res.status(404).json({message: 'No hay ordenes de tarea para  el empleado'});
//             }
//             res.status(200).json(data);
//             console.log('Ordenes de tarea encontradas:', data);
//         } catch (error) {
//             console.log('Error getting ordenes de tarea', error);
//             res.status(500).json({message: 'Error getting ordenes de tarea', error});
            
//         }
//     }
// }

// export default new EmpleadoController();