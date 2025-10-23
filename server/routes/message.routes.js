// import express from 'express';
// import  authenticateToken  from '../routes/authMiddleware.js';
// import messageControllers from '../controllers/message.Controllers.js';
// import fileUpload from 'express-fileupload';

// const routeMessage = express.Router();

// // Middleware to handle file uploads
// routeMessage.use(fileUpload({
//     limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB limit
//     useTempFiles: true,
//     tempFileDir: './uploads' // Directory to store temporary files

// }));

// // Route to create a new message
// routeMessage.post('/createmessage', authenticateToken, messageControllers.createMensaje);
// // Route to get all messages
// routeMessage.get('/getallmessages', authenticateToken, messageControllers.getAllMessages);
// // Route to get a message by ID
// routeMessage.get('/getonemessage/:id', authenticateToken, messageControllers.getOneMessages);
// // Route to update a message by ID
// routeMessage.put('/updatemessage/:id', authenticateToken, messageControllers.updateMessage);
// // Route to delete a message by id 
// routeMessage.delete('/deletemessage/:id', authenticateToken, messageControllers.deleteMessage);


// export default routeMessage;