const { pool }   = require('../../config/database');
const { analizarComentario } = require('../services/iaService');

const INDICE_MAP = {
  muy_bien:    1,
  bien:        2,
  neutral:     3,
  estresado:   4,
  desmotivado: 5
};

/**
 * POST /api/registros
 * Body: { estado_emocional, factores[], comentario? }
 *
 * ANONIMIZACIÓN:
 *   1. Se verifica que el usuario no haya registrado hoy (via registro_tokens).
 *   2. Se inserta el registro SIN user_id — solo area_id + fecha.
 *   3. Se marca el token como usado (no se puede rastrear el registro al usuario).
 *   4. Si hay comentario, se guarda en tabla separada `comentarios` (tampoco tiene user_id).
 */
async function crearRegistro(req, res) {
  const { estado_emocional, factores = [], comentario } = req.body;
  const usuario = req.user;

  if (!usuario.area_id) {
    return res.status(400).json({ error: 'Tu usuario no tiene área asignada' });
  }

  const estadosValidos = Object.keys(INDICE_MAP);
  if (!estadosValidos.includes(estado_emocional)) {
    return res.status(400).json({ error: 'Estado emocional inválido' });
  }

  const hoy = new Date().toISOString().split('T')[0];
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    // 1. Verificar doble registro
    const [tokenRows] = await conn.query(
      'SELECT id, usado FROM registro_tokens WHERE user_id = ? AND fecha = ?',
      [usuario.id, hoy]
    );

    if (tokenRows.length > 0 && tokenRows[0].usado) {
      await conn.rollback();
      return res.status(409).json({ error: 'Ya registraste tu estado hoy' });
    }

    // 2. Insertar registro ANÓNIMO (sin user_id)
    const [regResult] = await conn.query(
      `INSERT INTO registros (area_id, fecha, estado_emocional, indice_numerico)
       VALUES (?, ?, ?, ?)`,
      [usuario.area_id, hoy, estado_emocional, INDICE_MAP[estado_emocional]]
    );
    const registroId = regResult.insertId;

    // 3. Factores
    const factoresValidos = [
      'carga_trabajo', 'relacion_equipo', 'liderazgo',
      'factores_personales', 'ambiente_fisico', 'otro'
    ];
    for (const factor of factores) {
      if (factoresValidos.includes(factor)) {
        await conn.query(
          'INSERT INTO registro_factores (registro_id, factor) VALUES (?, ?)',
          [registroId, factor]
        );
      }
    }

    // 4. Marcar token como usado (desvincula usuario del registro)
    await conn.query(
      `INSERT INTO registro_tokens (user_id, fecha, usado, expires_at)
       VALUES (?, ?, 1, DATE_ADD(NOW(), INTERVAL 1 DAY))
       ON DUPLICATE KEY UPDATE usado = 1`,
      [usuario.id, hoy]
    );

    // 5. Comentario libre (tabla separada, sin registro_id)
    let analisisIA = null;
    if (comentario && comentario.trim().length > 0) {
      const [comentResult] = await conn.query(
        'INSERT INTO comentarios (area_id, fecha, texto_original) VALUES (?, ?, ?)',
        [usuario.area_id, hoy, comentario.trim()]
      );

      // Analizar con IA de forma asíncrona (no bloquea la respuesta)
      analizarComentario(comentResult.insertId, comentario, estado_emocional).catch(console.error);
      analisisIA = 'procesando';
    }

    await conn.commit();

    res.status(201).json({
      message: 'Registro enviado correctamente',
      analisis_ia: analisisIA
    });

  } catch (err) {
    await conn.rollback();
    console.error('Error en crearRegistro:', err);
    res.status(500).json({ error: 'Error al guardar el registro' });
  } finally {
    conn.release();
  }
}

/**
 * GET /api/registros/estado-hoy
 * Indica si el usuario ya registró hoy (sin revelar qué registró)
 */
async function estadoHoy(req, res) {
  const hoy = new Date().toISOString().split('T')[0];
  const [rows] = await pool.query(
    'SELECT usado FROM registro_tokens WHERE user_id = ? AND fecha = ?',
    [req.user.id, hoy]
  );
  res.json({ registrado: rows.length > 0 && rows[0].usado === 1 });
}

module.exports = { crearRegistro, estadoHoy };
