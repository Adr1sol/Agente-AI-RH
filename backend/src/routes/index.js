const express  = require('express');
const router   = express.Router();
const { authMiddleware, requireRol } = require('../middleware/auth');
const { login, register }            = require('../controllers/authController');
const { crearRegistro, estadoHoy }   = require('../controllers/registroController');
const { dashboardJefatura, dashboardRH } = require('../controllers/dashboardController');
const { generarReporteClima }        = require('../services/iaService');
const { pool }                       = require('../../config/database');

// ── Auth ──────────────────────────────────────────────────────────
router.post('/auth/login',    login);
router.post('/auth/register', authMiddleware, requireRol('rh'), register);

// ── Registro diario (funcionarios) ───────────────────────────────
router.post('/registros',         authMiddleware, requireRol('funcionario'), crearRegistro);
router.get ('/registros/hoy',     authMiddleware, requireRol('funcionario'), estadoHoy);

// ── Dashboard jefatura (solo su área) ────────────────────────────
router.get('/dashboard/equipo',   authMiddleware, requireRol('jefatura', 'rh'), dashboardJefatura);

// ── Dashboard RH (todas las áreas) ───────────────────────────────
router.get('/dashboard/global',   authMiddleware, requireRol('rh'), dashboardRH);

// ── Reporte IA (RH genera reporte de un área) ─────────────────────
router.post('/reportes/generar',  authMiddleware, requireRol('rh'), async (req, res) => {
  const { area_id, periodo_inicio, periodo_fin } = req.body;
  if (!area_id || !periodo_inicio || !periodo_fin) {
    return res.status(400).json({ error: 'Faltan area_id, periodo_inicio o periodo_fin' });
  }
  try {
    const reporte = await generarReporteClima(area_id, periodo_inicio, periodo_fin);

    // Calcular índice del período para guardar el reporte
    const [idx] = await pool.query(`
      SELECT ROUND((6 - AVG(indice_numerico)) * 2, 2) AS indice
      FROM registros WHERE area_id = ? AND fecha BETWEEN ? AND ?
    `, [area_id, periodo_inicio, periodo_fin]);

    const indice = idx[0]?.indice || 0;
    const estado = indice < 6 ? 'alerta' : indice < 7 ? 'en_observacion' : 'saludable';

    await pool.query(`
      INSERT INTO reportes_clima
        (area_id, periodo_inicio, periodo_fin, indice_bienestar, estado_general, resumen_ia, generado_por)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [area_id, periodo_inicio, periodo_fin, indice, estado, reporte, req.user.id]);

    res.json({ reporte, indice_bienestar: indice, estado });
  } catch (err) {
    console.error('Error generando reporte:', err);
    res.status(500).json({ error: 'Error al generar el reporte' });
  }
});

// ── Áreas (RH administra) ─────────────────────────────────────────
router.get('/areas', authMiddleware, async (req, res) => {
  const [areas] = await pool.query('SELECT * FROM areas WHERE activa = 1');
  res.json(areas);
});

// ── Alertas ───────────────────────────────────────────────────────
router.get('/alertas', authMiddleware, requireRol('rh'), async (req, res) => {
  const [alertas] = await pool.query(`
    SELECT al.*, a.nombre AS area_nombre
    FROM alertas al JOIN areas a ON al.area_id = a.id
    WHERE al.resuelta = 0 ORDER BY al.created_at DESC
  `);
  res.json(alertas);
});

router.patch('/alertas/:id/resolver', authMiddleware, requireRol('rh'), async (req, res) => {
  await pool.query('UPDATE alertas SET resuelta = 1 WHERE id = ?', [req.params.id]);
  res.json({ message: 'Alerta marcada como resuelta' });
});

module.exports = router;
