import jwt from 'jsonwebtoken';

export function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token  = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ message: 'Token not provided' });

    jwt.verify(token, process.env.TOKEN_SECRET, (err, user) =>{
        if (err) return res.status(403).json({ message: 'Invalid token' });
        req.user = user; // se pasa el usuario decodificado al request y usario del token
        next();
    });
}