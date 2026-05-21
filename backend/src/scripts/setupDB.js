require('dotenv').config({ path: require('path').resolve(__dirname, '../../../.env') });
const { pool } = require('../../config/database');

async function setup() {
  const tablas = [
    `CREATE TABLE IF NOT EXISTS areas (
      id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      nombre      VARCHAR(100) NOT NULL,
      descripcion VARCHAR(255),
      activa      TINYINT(1) DEFAULT 1,
      created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS usuarios (
      id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      nombre        VARCHAR(150) NOT NULL,
      email         VARCHAR(150) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      rol           ENUM('funcionario','jefatura','rh') NOT NULL DEFAULT 'funcionario',
      area_id       INT UNSIGNED,
      activo        TINYINT(1) DEFAULT 1,
      created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (area_id) REFERENCES areas(id) ON DELETE SET NULL
    )`,
    `CREATE TABLE IF NOT EXISTS registros (
      id               INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      area_id          INT UNSIGNED NOT NULL,
      fecha            DATE NOT NULL,
      estado_emocional ENUM('muy_bien','bien','neutral','estresado','desmotivado') NOT NULL,
      indice_numerico  TINYINT UNSIGNED NOT NULL,
      created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (area_id) REFERENCES areas(id)
    )`,
    `CREATE TABLE IF NOT EXISTS registro_factores (
      id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      registro_id INT UNSIGNED NOT NULL,
      factor      ENUM('carga_trabajo','relacion_equipo','liderazgo','factores_personales','ambiente_fisico','otro') NOT NULL,
      FOREIGN KEY (registro_id) REFERENCES registros(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS comentarios (
      id               INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      area_id          INT UNSIGNED NOT NULL,
      fecha            DATE NOT NULL,
      texto_original   TEXT NOT NULL,
      sentimiento_ia   ENUM('positivo','neutro','negativo') DEFAULT NULL,
      temas_detectados JSON DEFAULT NULL,
      resumen_ia       TEXT DEFAULT NULL,
      procesado        TINYINT(1) DEFAULT 0,
      created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (area_id) REFERENCES areas(id)
    )`,
    `CREATE TABLE IF NOT EXISTS registro_tokens (
      id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      user_id    INT UNSIGNED NOT NULL,
      fecha      DATE NOT NULL,
      usado      TINYINT(1) DEFAULT 0,
      expires_at TIMESTAMP NOT NULL,
      UNIQUE KEY uniq_user_fecha (user_id, fecha),
      FOREIGN KEY (user_id) REFERENCES usuarios(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS reportes_clima (
      id               INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      area_id          INT UNSIGNED,
      periodo_inicio   DATE NOT NULL,
      periodo_fin      DATE NOT NULL,
      indice_bienestar DECIMAL(4,2),
      estado_general   ENUM('saludable','en_observacion','alerta') NOT NULL,
      resumen_ia       TEXT,
      temas_json       JSON,
      generado_por     INT UNSIGNED,
      created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (area_id) REFERENCES areas(id),
      FOREIGN KEY (generado_por) REFERENCES usuarios(id)
    )`,
    `CREATE TABLE IF NOT EXISTS alertas (
      id                INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      area_id           INT UNSIGNED NOT NULL,
      tipo              ENUM('patron_negativo','indice_bajo','participacion_baja') NOT NULL,
      descripcion       TEXT,
      dias_consecutivos TINYINT UNSIGNED DEFAULT 0,
      resuelta          TINYINT(1) DEFAULT 0,
      created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (area_id) REFERENCES areas(id)
    )`,
    `INSERT IGNORE INTO areas (id, nombre) VALUES
      (1,'Ventas'),(2,'Operaciones'),(3,'Finanzas'),(4,'Marketing'),(5,'Tecnologia'),(6,'Legal')`,
    `INSERT IGNORE INTO usuarios (id, nombre, email, password_hash, rol, area_id) VALUES
      (1,'Admin RH','rh@garnier.com','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uHeWJHIiW','rh',NULL),
      (2,'Jefe Ventas','jefe.ventas@garnier.com','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uHeWJHIiW','jefatura',1),
      (3,'Ana Funcionaria','ana@garnier.com','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uHeWJHIiW','funcionario',1)`
  ];

  for (const sql of tablas) {
    try {
      await pool.query(sql);
      const nombre = sql.trim().split('\n')[0].substring(0, 60);
      console.log('✅ ', nombre);
    } catch (err) {
      console.error('❌  Error:', err.message);
    }
  }

  console.log('\n🎉  Base de datos lista.');
  console.log('👤  Usuarios creados con contraseña: garnier123\n');
  process.exit(0);
}

setup();
