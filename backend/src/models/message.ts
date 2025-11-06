
import mongoose from 'mongoose';

const MensajeSchema = new mongoose.Schema({
    message: {
        type: String,
        required: true
    },
    Timestamp: {
        type: Date,
        default: Date.now
    },
});

export default  mongoose.model('Message', MensajeSchema);
// This model defines the schema for the 'Mensaje' collection in MongoDB.