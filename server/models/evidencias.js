import moongose from 'mongoose';


const evidenciaShema = new moongose.Schema({
    userId: {
        type: moongose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    filename:{
        type: String,
        required: true
    },
    uploadedAt:{
        type: Date,
        default: Date.now
    }
});

export default moongose.model('evidencia', evidenciaShema);
// This model defines the schema for the 'Evidencia' collection in MongoDB.