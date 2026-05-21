require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') })
const express   = require('express')
const cors      = require('cors')
const rateLimit = require('express-rate-limit')
const { testConnection } = require('../config/database')
const routes    = require('./routes')

const app  = express()
const PORT = process.env.PORT || 3000

app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))
app.use(express.json({ limit: '50kb' }))
app.use('/api/', rateLimit({ windowMs: 15 * 60 * 1000, max: 200 }))
app.use('/api', routes)
app.get('/health', (req, res) => res.json({ status: 'ok', time: new Date() }))
app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }))
app.use((err, req, res, next) => res.status(500).json({ error: 'Error interno' }))

async function start() {
  await testConnection()
  app.listen(PORT, () => {
    console.log(`\n🚀  Garnier HR Backend en http://localhost:${PORT}`)
    console.log(`📋  Endpoints:\n    POST /api/auth/login\n    POST /api/auth/register\n    POST /api/registros\n    GET  /api/dashboard/global\n    GET  /api/alertas\n`)
  })
}
start()
