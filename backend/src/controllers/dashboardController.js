const { pool } = require('../../config/database');

/**
 * GET /api/dashboard/equipo
 * Vista jefatura: clima de su área únicamente.
 * Query params: periodo=semana|mes  (default: semana)
 */
async function dashboardJefatura(req, res) {
  const areaId  = req.user.area_id;
  const periodo = req.query.periodo === 'mes' ? 30 : 7;

  if (!areaId) {
    return res.status(400).json({ error: 'No tenés área asignada' });
  }

  try {
    // Índice de bienestar promedio (1=muy_bien ... 5=desmotivado → invertir)
    const [indiceRows] = await pool.query(`
      SELECT
        ROUND(AVG(indice_numerico), 2)          AS indice_bruto,
        ROUND((6 - AVG(indice_numerico)) * 2, 2) AS indice_bienestar,
        COUNT(*)                                  AS total_registros
      FROM registros
      WHERE area_id = ?
        AND fecha >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
    `, [areaId, periodo]);

    // Distribución de estados
    const [distribucion] = await pool.query(`
      SELECT estado_emocional, COUNT(*) AS cantidad
      FROM registros
      WHERE area_id = ?
        AND fecha >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
      GROUP BY estado_emocional
    `, [areaId, periodo]);

    // Factores más reportados
    const [factores] = await pool.query(`
      SELECT rf.factor, COUNT(*) AS cantidad
      FROM registro_factores rf
      JOIN registros r ON rf.registro_id = r.id
      WHERE r.area_id = ?
        AND r.fecha >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
      GROUP BY rf.factor
      ORDER BY cantidad DESC
    `, [areaId, periodo]);

    // Tendencia diaria (últimos 7 días siempre)
    const [tendencia] = await pool.query(`
      SELECT
        fecha,
        ROUND((6 - AVG(indice_numerico)) * 2, 2) AS indice_bienestar,
        COUNT(*) AS registros
      FROM registros
      WHERE area_id = ?
        AND fecha >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
      GROUP BY fecha
      ORDER BY fecha ASC
    `, [areaId]);

    // Temas IA de comentarios del período
    const [temas] = await pool.query(`
      SELECT temas_detectados
      FROM comentarios
      WHERE area_id = ?
        AND fecha >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
        AND temas_detectados IS NOT NULL
    `, [areaId, periodo]);

    // Participación (total_registros vs total usuarios del área)
    const [totalUsuarios] = await pool.query(
      'SELECT COUNT(*) AS total FROM usuarios WHERE area_id = ? AND activo = 1 AND rol = "funcionario"',
      [areaId]
    );

    // Estado del área
    const indice = indiceRows[0]?.indice_bienestar || 0;
    let estado = 'saludable';
    if (indice < 6.0) estado = 'alerta';
    else if (indice < 7.0) estado = 'en_observacion';

    // Consolidar temas detectados por IA
    const temasConsolidados = {};
    for (const row of temas) {
      if (!row.temas_detectados) continue;
      const arr = typeof row.temas_detectados === 'string'
        ? JSON.parse(row.temas_detectados)
        : row.temas_detectados;
      for (const tema of arr) {
        temasConsolidados[tema] = (temasConsolidados[tema] || 0) + 1;
      }
    }
    const temasOrdenados = Object.entries(temasConsolidados)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([tema, cantidad]) => ({ tema, cantidad }));

    res.json({
      indice_bienestar:   indice,
      estado,
      total_registros:    indiceRows[0]?.total_registros || 0,
      total_usuarios:     totalUsuarios[0]?.total || 0,
      participacion_pct:  totalUsuarios[0]?.total
        ? Math.round((indiceRows[0]?.total_registros / totalUsuarios[0]?.total) * 100)
        : 0,
      distribucion,
      factores,
      tendencia,
      temas_ia: temasOrdenados
    });

  } catch (err) {
    console.error('dashboardJefatura error:', err);
    res.status(500).json({ error: 'Error al obtener el dashboard' });
  }
}

/**
 * GET /api/dashboard/global
 * Vista RH: todas las áreas + alertas + comparativo.
 */
async function dashboardRH(req, res) {
  const periodo = req.query.periodo === 'mes' ? 30 : 7;

  try {
    // Índice por área
    const [areas] = await pool.query(`
      SELECT
        a.id,
        a.nombre,
        ROUND((6 - AVG(r.indice_numerico)) * 2, 2) AS indice_bienestar,
        COUNT(r.id) AS total_registros,
        (SELECT COUNT(*) FROM usuarios u WHERE u.area_id = a.id AND u.activo = 1 AND u.rol = 'funcionario') AS total_usuarios
      FROM areas a
      LEFT JOIN registros r ON r.area_id = a.id
        AND r.fecha >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
      WHERE a.activa = 1
      GROUP BY a.id, a.nombre
      ORDER BY indice_bienestar ASC
    `, [periodo]);

    // Clasificar cada área
    const areasConEstado = areas.map(a => ({
      ...a,
      participacion_pct: a.total_usuarios
        ? Math.round((a.total_registros / a.total_usuarios) * 100)
        : 0,
      estado: !a.indice_bienestar
        ? 'sin_datos'
        : a.indice_bienestar < 6.0
          ? 'alerta'
          : a.indice_bienestar < 7.0
            ? 'en_observacion'
            : 'saludable'
    }));

    // Índice global
    const [global] = await pool.query(`
      SELECT ROUND((6 - AVG(indice_numerico)) * 2, 2) AS indice_global, COUNT(*) AS total
      FROM registros
      WHERE fecha >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
    `, [periodo]);

    // Alertas activas
    const [alertas] = await pool.query(`
      SELECT al.*, a.nombre AS area_nombre
      FROM alertas al
      JOIN areas a ON al.area_id = a.id
      WHERE al.resuelta = 0
      ORDER BY al.created_at DESC
    `);

    // Tendencia global semanal (siempre 7 días)
    const [tendenciaGlobal] = await pool.query(`
      SELECT
        fecha,
        ROUND((6 - AVG(indice_numerico)) * 2, 2) AS indice_bienestar
      FROM registros
      WHERE fecha >= DATE_SUB(CURDATE(), INTERVAL 28 DAY)
      GROUP BY fecha
      ORDER BY fecha ASC
    `);

    // Temas globales de IA
    const [temasGlobal] = await pool.query(`
      SELECT temas_detectados, area_id
      FROM comentarios
      WHERE fecha >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
        AND temas_detectados IS NOT NULL
    `, [periodo]);

    const temasMap = {};
    for (const row of temasGlobal) {
      const arr = typeof row.temas_detectados === 'string'
        ? JSON.parse(row.temas_detectados)
        : row.temas_detectados;
      if (!arr) continue;
      for (const tema of arr) {
        temasMap[tema] = (temasMap[tema] || 0) + 1;
      }
    }
    const temas = Object.entries(temasMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([tema, cantidad]) => ({ tema, cantidad }));

    res.json({
      indice_global:    global[0]?.indice_global || 0,
      total_registros:  global[0]?.total || 0,
      areas:            areasConEstado,
      alertas,
      tendencia_global: tendenciaGlobal,
      temas_globales:   temas
    });

  } catch (err) {
    console.error('dashboardRH error:', err);
    res.status(500).json({ error: 'Error al obtener el dashboard global' });
  }
}

module.exports = { dashboardJefatura, dashboardRH };
