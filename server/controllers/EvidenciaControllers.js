// const evidencias = require("../models/evidencias");
import evidencia from "../models/evidencias.js";

export const controllerEvidence= async(req, res)=> {
    console.log('req.files', req.files);
    console.log('req.user:', req.user);
    console.log('req.user._id:', req.user ? req.user._id : null);
    try {

        const userId = req.user.id; // Asumiendo que el ID del usuario está en req.user._id
    
        if (!req.files.evidence|| !req.files.evidence) {
            return res.status(400).json({ message: 'No files were uploaded.' });
        }

        const evidenceFile = new evidencia({
            userId: userId,
            filename: req.files.evidence.name, // Asegúrate de que req.file.filename esté definido

        });
        await evidenceFile.save();
        res.status(201).json({ message: 'Evidence uploaded successfully', evidenceFile });

    } catch (error){
        console.error('Error uploading evidence:', error);
        res.status(500).json({message: 'Error uploading evidence', error});
    }
}


