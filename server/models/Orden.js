const moongose = require('mongoose');

const OrdenSchema = new moongose.Schema({
    userId:{
        type: moongose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    description: {
        type: String,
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
})

module.exports = moongose.model('Orden', OrdenSchema);
// This model defines the schema for the 'Orden' collection in MongoDB.