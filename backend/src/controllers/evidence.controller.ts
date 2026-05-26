// // const evidencias = require("../models/evidencias");
// import evidencia from "../models/evidencias.js";

// export const controllerEvidence= async(req, res)=> {
//     console.log('req.files', req.files);
//     console.log('req.user:', req.user);
//     console.log('req.user._id:', req.user ? req.user._id : null);
//     try {
//         const userId = req.user.id; // Asumiendo que el ID del usuario está en req.user._id
//         if (!req.files.evidence) {
//             return res.status(400).json({ message: 'No files were uploaded.' });
//         }

//         const evidenceFile = new evidencia({
//             userId: userId,
//             filename: req.files.evidence.name, // Asegúrate de que req.file.filename esté definido

//         });
//         console.log('userId:', userId);
//         await evidenceFile.save();
//         res.status(201).json({ message: 'Evidence uploaded successfully'});

//     } catch (error){
//         console.error('Error uploading evidence:', error);
//         res.status(500).json({message: 'Error uploading evidence', error});
//     }
// }

// // estraer imagenes de la base de datos
// export const getEvidence = async (req,res) =>{
//     try {
//         const evidences = await evidencia.find({ userId: req.user.id });
//         res.status(200).json(evidences);
//     } catch (error) {
//         console.error('Error fetching evidence:', error);
//         res.status(500).json({ message: 'Error fetching evidence', error });
//     }
// }


