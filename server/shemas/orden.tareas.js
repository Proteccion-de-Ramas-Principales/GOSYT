const moongose = require('mongoose');

const OrdenSchema = new moongose.Schema({

    numeroOrden: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    jefe: {
        type: String,
        required: true
    },
    empleado:{
        type: String,
        required: true
    },

    fechaVisita:{
        type: Date,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    status: {
        type: String,
        enum: ['pending', 'in-progress', 'completed', 'cancelled'],
        default: 'pending'
    }
});

// This model defines the schema for the 'Orden' collection in MongoDB.

const Orden = moongose.model('Orden', OrdenSchema);
export default Orden;