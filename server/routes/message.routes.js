import express from 'express';
import { authenticateToken } from './authMiddleware.js';
import messageControllers from '../controllers/message.Controllers.js';
import fileUpload from 'express-fileupload';

const routeMessage = express.Router();

// Middleware to handle file uploads
routeMessage.use(fileUpload({
    limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB limit
    useTempFiles: true,
    tempFileDir: './uploads' // Directory to store temporary files

}));

// Route to create a new message
routeMessage.post('/createmessage', authenticateToken, messageControllers.createMensaje);


export default routeMessage;