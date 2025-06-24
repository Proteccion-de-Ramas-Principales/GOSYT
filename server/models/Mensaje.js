const moongose = require('mongoose');

const MensajeSchema = new moongose.Schema({
    ObjectId:{
        type: moongose.Schema.Types.ObjectId,
        Ref: 'User',
        required: true
    },
    message: {
        type: String,
        required: true
    },
    Timestamp: {
        type: Date,
        default: Date.now
    },
});

module.exports = moongose.model('Mensaje', MensajeSchema);
// This model defines the schema for the 'Mensaje' collection in MongoDB.