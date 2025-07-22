
import Message from '../shemas/message.js';
import messageModelo from '../models/message.js';
import mongoose from 'mongoose';

// subir mensaje 
class messageController {
    async createMensaje(req, res) {
        try {
            const { message} = req.body;
            console.log('Request message', message);
            
            const newMessage = await messageModelo.create({  message });
            console.log('newMessage', newMessage);
            
            // Si se requiere asociar el mensaje con un usuario, se puede hacer así:
            if (req.user && req.user.id) {
                newMessage.user = req.user.id;
            }
            // Guardar el mensaje en la base de datos
            newMessage.userId = new mongoose.Types.ObjectId(req.user.id); // Asegúrate that userId is set
            console.log('newMessage.userId', newMessage.userId);
            console.log('Saving newMessage:', newMessage);
            // Guardar el mensaje en la base de datos
            await newMessage.save();
            res.status(201).json({message: "message created successfully", newMessage});
            console.log('Message created successfully:', newMessage);
            
            
        } catch (error) {
            console.error('Error creating message:', error);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    }

    // Other methods can be added here as needed
}

export default new messageController();
