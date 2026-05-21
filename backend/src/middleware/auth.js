const jwt = require('jsonwebtoken');

/**
 * Verifica el token JWT en el header Authorization: Bearer <token>
 * Adjunta req.user = { id, rol, area_id, nombre }
 */
function authMiddleware(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token requerido' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Token inválido o expirado' });
  }
}

/**
 * Fábrica de middleware para restringir por rol.
 * Uso: requireRol('rh')  o  requireRol('jefatura', 'rh')
 */
function requireRol(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'No autenticado' });
    if (!roles.includes(req.user.rol)) {
      return res.status(403).json({
        error: `Acceso denegado. Se requiere rol: ${roles.join(' o ')}`
      });
    }
    next();
  };
}

module.exports = { authMiddleware, requireRol };
