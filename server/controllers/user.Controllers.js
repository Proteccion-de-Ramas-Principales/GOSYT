import UserModelo from '../models/user.js';
import { uploadImage, deleteImage } from '../cloudinay.js';
import fs from 'fs-extra'
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';


class UsersController{
    constructor(){

    }

    async create(req, res){
        try{
            const {nombre, apellido, edad, email, confirmEmail, empleado, password, confirmPassword} = req.body;
            console.log('Request body', req.body);

            if(password !== confirmPassword || email !== confirmEmail){
                return res.status(400).json({message: 'Passwords or Email do not match'})};

            // Encriptar la contraseña
            const hashedPassword = await bcrypt.hash(password, 10); 
            const userData = {nombre, apellido, edad, email, empleado, password: hashedPassword};
            const user = await UserModelo.create(userData);
            

            //Generar token
            const token = jwt.sign({id: user._id}, process.env.TOKEN_SECRET, {
                expiresIn: '1h'});

            if(req.files?.image){
                const result =  await uploadImage(req.files.image.tempFilePath);
                user.image ={
                public_id : result.public_id,
                secure_url: result.secure_url
                }
                await user.save();
               await fs.unlink(req.files.image.tempFilePath); // eliminar archivos del local cuando se sube a clodinary
            }
            
            res.status(201).json({user, token});

        }catch(error){
            console.log(error);
            res.status(500).json({message: 'Error creating user', error})
        }
    };

    async login(req, res){
        try{
            const {email, password} = req.body;
            const user = await UserModelo.login(email);
            console.log('user', user);
            if (!user){
                return res.status(404).json({message: 'Incorrect Email or passsword'});
            }

            const isMacth = await bcrypt.compare(password, user.password);
            console.log('isMacth', isMacth);
            if(!isMacth){
                return res.status(404).json({message: 'Incorrect Email or passsword'});
            }
            //Generar token
            const token = jwt.sign({id: user._id}, process.env.TOKEN_SECRET, {
                expiresIn: '1h'
            });

            res.json({token})
            

        } catch(error){
            console.log('error during login', error);
            res.status(500).json({message: 'Error logging in', error});
        }

    }

    async getPerfil(req, res){
        try{
            
            const userId = req.user.id; // esta es la forma de obtener el id del usuario que se encuentra en el token
            console.log('Request user', userId);
            const user = await UserModelo.getOne(userId);
            console.log('user', user);
            if(!user) return res.status(404).json({message: 'Usuario no encontrado'});
            res.json(user);

        } catch(err){
            console.log(err)
            res.status(500).json({message: 'Error al obtener el perfil'})
        }
    }

    async update(req, res){
        try{
            console.log('Request files', req.files);
            const {id} = req.params;
            const {nombre, apellido, edad} = req.body;
            const updates = {nombre, apellido, edad};
            console.log('UPDATES',updates);
            const user = await UserModelo.update(id, updates, {new:true, runValidators:true});
            if (!user){
                return res.status(404).json({message: 'User not found'});
            };

            if(req.files && req.files.image){
                console.log('archivo recibido', req.files.image);
                const tempFilePath = req.files.image.tempFilePath;
                console.log('tempFilePath', tempFilePath);

                if(!tempFilePath){
                    console.error('tempFilePath no existe');
                    return res.status(400).json({message: 'tempFilePath no existe'});
                }

                try{
                    const result = await uploadImage(req.files.image.tempFilePath);
                    user.image = {
                        public_id: result.public_id,
                        secure_url: result.secure_url
                    }
                    await user.save();
                    if(req.files?.image?.tempFilePath){
                        await fs.unlink(req.files.image.tempFilePath);// eliminar archivos del local cuando se sube a clodinary
                    }else{
                        console.error('Error: tempFilePath no existe');
                    }
                    
                } catch(uploadError){
                    console.log('error uploading image', uploadError);
                    return res.status(500).json({message: 'Error uploading image', uploadError});
                }
            } 
                res.status(200).json(user);
        }catch(error){
            console.log('error during update', error);
            res.status(500).json({message: 'Error updating user', error});  
        }
    };

    async delete(req, res){
        try{
            const {id} = req.params;
            const data = await UserModelo.delete(id);
            if(!data){
                return res.status(404).json({message: 'User not found'})
            }
            
            if(data.image?.public_id){
                await deleteImage(data.image.public_id);
            }
            res.status(201).json({message: 'User deleted succesfully'});
        }catch(error){
            res.status(500).json({message: 'Error deleting user', error});
        }
    };

    async getAll(req, res){
        try{
            const data = await UserModelo.getAll(req.body);
            // orden de obtencion de datos 
            const formttedData = data.map(user => ({
                _id: user._id,
                nombre: user.nombre,
                apellido: user.apellido,
                edad: user.edad,
                image: user.image,
                createdAt: user.createdAt, // Agregamos createdAt si es necesario  
                updatedAt: user.updatedAt, // Agregamos updatedAt si es necesario  
                __v: user.__v
            }))
             res.status(200).json(formttedData);
        }catch(error){
            res.status(500).json({message: 'Error finding users', error});
        }
    };

    async getFilter(req, res){
        try{
            const {nombre} = req.params;
            const data = await UserModelo.getFilter(nombre);

            if(data.length == 0 || !data){
                console.log('No user found');
                return res.status(404).json({message:'No user found'});
            }
            res.status(200).json(data);

        }catch(error){
            res.status(500).json({message: 'Error finding users', error});
        }
    };

    async getOne(req, res){
        try{
            const id = req.params.id;
            const data = await UserModelo.getOne(id);
            if(!data){
                return res.status(404).json({message: 'User not found'})
            }
            res.status(200).json(data);
        }catch(error){
            res.status(500).json({message: 'Error finding user', error});
        }
    };
}

export default new UsersController();