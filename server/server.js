import express from 'express';
import 'dotenv/config';
import routeJefe from './routes/jefe.routes.js';
import routeEmpleado from './routes/empleado.routes.js';
import routeEvidence from './routes/evidence.routes.js';
import routeMessage from './routes/message.routes.js';
import bodyParser from 'body-parser';
import cors from 'cors';
import dbClient from './config/dbClient.js';
import dotenv from 'dotenv';



dotenv.config();
const app = express();
app.use(express.json());
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use('/jefe',routeJefe)
app.use('/usuario', routeEmpleado);
app.use('/evidence', routeEvidence);
app.use('/message', routeMessage);

try{
    const PORT = process.env.PORT || 4000;
    app.listen(PORT, '0.0.0.0', () => {
        console.log(`Server is running on port ${PORT}`);
    });
}catch(err){
    console.log(err);
}

process.on('SIGINT', async()=>{
    dbClient.cerrandoBD();
    process.exit(0);
})