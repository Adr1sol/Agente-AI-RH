const { pool } = require('../../config/database')

async function analizarComentario(comentarioId, texto, estadoEmocional) {
  try {
    await pool.query(
      'UPDATE comentarios SET procesado = 1 WHERE id = ?',
      [comentarioId]
    )
  } catch (err) {
    console.error('Error en analizarComentario:', err.message)
  }
}

async function verificarPatrones(areaId) {
  if (!areaId) return
  try {
    const [dias] = await pool.query(`
      SELECT fecha, AVG(indice_numerico) AS indice_promedio
      FROM registros
      WHERE area_id = ? AND fecha >= DATE_SUB(CURDATE(), INTERVAL 5 DAY)
      GROUP BY fecha ORDER BY fecha ASC
    `, [areaId])

    if (dias.length < 3) return

    let diasNegativos = 0
    for (const dia of dias) {
      if (dia.indice_promedio >= 3.5) diasNegativos++
    }

    if (diasNegativos >= 3) {
      await pool.query(`
        INSERT INTO alertas (area_id, tipo, descripcion, dias_consecutivos)
        VALUES (?, 'patron_negativo', ?, ?)
        ON DUPLICATE KEY UPDATE dias_consecutivos = VALUES(dias_consecutivos), created_at = CURRENT_TIMESTAMP
      `, [areaId, `El área registra ${diasNegativos} días con estados negativos predominantes.`, diasNegativos])
    }
  } catch (err) {
    console.error('Error en verificarPatrones:', err.message)
  }
}

async function generarReporteClima(areaId, periodoInicio, periodoFin) {
  const [areaNombre] = await pool.query('SELECT nombre FROM areas WHERE id = ?', [areaId])
  return `Reporte de clima del área ${areaNombre[0]?.nombre || areaId} del ${periodoInicio} al ${periodoFin}. Configure ANTHROPIC_API_KEY para reportes con IA.`
}

module.exports = { analizarComentario, verificarPatrones, generarReporteClima }