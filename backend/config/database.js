const mysql = require('mysql2/promise')
require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') })

const pool = mysql.createPool({
  host:     process.env.DB_HOST     || 'localhost',
  port:     parseInt(process.env.DB_PORT) || 3306,
  user:     process.env.DB_USER     || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME     || 'garnier_bienestar',
  waitForConnections: true,
  connectionLimit: 10,
  timezone: '+00:00',
})

async function testConnection() {
  try {
    const conn = await pool.getConnection()
    console.log('✅  MySQL conectado correctamente')
    conn.release()
  } catch (err) {
    console.error('❌  Error MySQL:', err.message)
    process.exit(1)
  }
}

module.exports = { pool, testConnection }
