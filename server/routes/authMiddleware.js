import jwt from 'jsonwebtoken';

export default function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token  = authHeader && authHeader.split(' ')[1]; // Bearer token extracts the token from the Authorization header

    if (!token) return res.status(401).json({ message: 'Token not provided' });

    try {
        const payload = jwt.verify(token, process.env.TOKEN_SECRET);
        req.usuario = payload; // Attach the decoded user information to the request object
        next(); // Call the next middleware or route handler
        
    } catch (error) {
        console.error('Error in authenticateToken:', error);
        return res.status(500).json({ message: 'Internal server error' });
        
    }

    // jwt.verify(token, process.env.TOKEN_SECRET, (err, empleado) =>{
    //     if (err) return res.status(403).json({ message: 'Invalid token' });
    //     req.empleado = empleado; // se pasa el usuario decodificado al request y usario del token
    //     next();
    // });

}

 // middleware para  verifical rol 
    export  const soloJefes = (req, res, next) =>{
        if (req.usuario.rol !== 'jefe'){
            return res.status(403).json({mmesage: 'Acesso denegado, solo jefes pueden acceder a esta ruta'});
        }
        next();
    }

    export const soloEmpleados = (req, res, next) =>{
        if (req.usuario.rol !== 'empleado'){    
            return res.status(403).json({message: 'Acesso denegado, solo empleados pueden acceder a esta ruta'});
        }       
        next();
    }
//     