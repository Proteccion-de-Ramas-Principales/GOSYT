import jwt from 'jsonwebtoken';

export default function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token  = authHeader && authHeader.split(' ')[1]; // Bearer token extracts the token from the Authorization header

    if (!token) return res.status(401).json({ message: 'Token not provided' });

    jwt.verify(token, process.env.TOKEN_SECRET, (err, empleado) =>{
        if (err) return res.status(403).json({ message: 'Invalid token' });
        req.empleado = empleado; // se pasa el usuario decodificado al request y usario del token
        next();
    });
}