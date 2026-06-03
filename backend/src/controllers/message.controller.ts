
// import Message from '../models/message.js';
// import messageModelo from '../repositories/message.js';
// import mongoose from 'mongoose';

// subir mensaje 
// class messageController {
//     async createMensaje(req, res) {
//         try {
//             const { message} = req.body;
//             console.log('Request message', message);
            
//             const newMessage = await messageModelo.create({  message });
//             console.log('newMessage', newMessage);
            
//             // Si se requiere asociar el mensaje con un usuario, se puede hacer así:
//             if (req.user && req.user.id) {
//                 newMessage.user = req.user.id;
//             }
//             // Guardar el mensaje en la base de datos
//             newMessage.userId = new mongoose.Types.ObjectId(req.user.id); // Asegúrate that userId is set
//             console.log('newMessage.userId', newMessage.userId);
//             console.log('Saving newMessage:', newMessage);
//             // Guardar el mensaje en la base de datos
//             await newMessage.save();
//             res.status(201).json({message: "message created successfully", newMessage});
//             console.log('Message created successfully:', newMessage);
            
            
//         } catch (error) {
//             console.error('Error creating message:', error);
//             res.status(500).json({ error: 'Internal Server Error' });
//         }
//     };

//     // Obtener todos los mensajes
//     async getAllMessages(req,res){
//         try {
//             const messages = await messageModelo.getAll();
//             if(!messages || messages.length ===0){
//                 return res.status(404).json({message: 'No messages found'});
//             }
//             res.status(200).json(messages);
//             console.log("Messages fetched succssfully:", messages);
            
//         } catch (error) {
//             console.error('Error fetching messages:', error);
//             res.status(500).json({error: 'Internal server error' });
            
//         }};
//     // obtener un mensaje por id   
//       async getOneMessages(req, res) {
//         try { 
//             const {id} = req.params;
//             const message = await messageModelo.getOne(id);
//             if(!message){
//                 return res.status(404).json({message: 'Mesaage not found'});
//             }
//             res.status(200).json(message);
//             console.log('Message fetched successfully:', message);
            
//         } catch (error) {
//             console.error('Error fetching message:', error);
//             res.status(500).json({ error: 'Internal Server Error' });
            
//         }
//       };
//     // Actualizar un mensaje por id
//     async updateMessage(req,res){
//         try {
//             const {id} = req.params;
//             const {message} = req.body;
//             const updateMessage = await messageModelo.update(id, {message});
//             // console.log('updateMessage', updateMessage);
//             console.log('message', message);
//             console.log('id', id);
//             if(!message || message.length === 0){
//                 return res.status(400).json({message: 'Message content is requered'});
//             }
//             if(!updateMessage){
//                 return res.status(404).json({message: 'Message not found'});
//             }
//             res.status(200).json({message: 'Message updated successfully 200', updateMessage});
//             console.log('Message updated successfully console:', updateMessage);

            
//         } catch (error) {
//             console.error('Error updating message:', error);
//             res.status(500).json({ error: 'Internal Server Error' });
            
//         }
//     };

//     // delete message for id
//     async deleteMessage(req, res){
//         try {
//             const {id} = req.params;
//             const deleteMessage = await messageModelo.delete(id);
//             if(!deleteMessage){
//                 return res.status(404).json({message: 'Messsage nor found'})
//             }
//             res.status(200).json({messasge: 'Message deleted succefully', deleteMessage});
//             console.log('Message deleted successfully:', deleteMessage);
            
//         } catch (error) {
//             console.error('Errror deleting message;', error);
//             res.status(500).json({error: 'Internal Server Error' });
//         }
//     }
// }

// export default new messageController();
