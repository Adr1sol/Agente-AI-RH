import { useState } from 'react'
import ChatBot from '../components/chat/ChatBot'
import api from '../services/api'

const SYS_BIENESTAR = `Eres el asistente de bienestar de Garnier & Garnier. Registrás el estado emocional diario del colaborador de forma empática y natural en español latinoamericano. NUNCA pedís nombre ni datos identificables. La privacidad es absoluta.
FLUJO (máx 4 turnos):
1) Interpretá la respuesta inicial con empatía genuina.
2) Preguntá qué factores influyeron: carga de trabajo, relación con el equipo, liderazgo, factores personales, ambiente físico.
3) Preguntá brevemente si quiere agregar algo más (opcional).
4) Cerrá con mensaje cálido e incluí al final exactamente:
REGISTRO_LISTO:{"estado":"muy_bien|bien|neutral|estresado|desmotivado","factores":["carga_trabajo","relacion_equipo","liderazgo","factores_personales","ambiente_fisico","otro"],"comentario":"texto o vacío"}
REGLAS: Respuestas cortas y cálidas. Si tenés estado + factor podés cerrar. Nunca menciones el JSON.`

const SYS_CONSULTAS = `Eres el asistente de Recursos Humanos de Garnier & Garnier, empresa costarricense inmobiliaria (Enhancing Land). Respondés consultas sobre: vacaciones (2 semanas/año según Código de Trabajo CR), teletrabajo, beneficios, permisos, aguinaldo, liquidaciones. Amable, claro, máximo 2 párrafos.`

const CHIPS_BIE = ['Muy bien, excelente día','Bien en general','Neutral, un día normal','Bastante estresado/a','Sin motivación hoy']
const CHIPS_CON = ['¿Cuántos días de vacaciones me corresponden?','¿Cómo funciona el teletrabajo?','¿Cuáles son mis beneficios?','¿Cómo solicito un permiso?']

export default function Bienestar() {
  const [tab, setTab] = useState('bienestar')

  async function handleSave(data) {
    try {
      await api.post('/registros', {
        estado_emocional: data.estado || 'neutral',
        factores: data.factores || [],
        comentario: data.comentario || undefined
      })
    } catch (e) {
      console.error('Error guardando registro:', e.message)
    }
  }

  return (
    <div className="page">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
        <div>
          <div className="page-title">Bienvenido/a, Colaborador/a</div>
          <div className="page-sub" style={{ marginBottom: 0 }}>Tu espacio personal · Todo lo que escribas es completamente anónimo</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#E8F2C0', borderRadius: 20, padding: '6px 14px', fontSize: 12, color: '#3B6D11' }}>
          🔒 Identidad protegida
        </div>
      </div>

      <div className="tabs">
        <button className={`tab-btn${tab === 'bienestar' ? ' active' : ''}`} onClick={() => setTab('bienestar')}>Cómo me siento hoy</button>
        <button className={`tab-btn${tab === 'consultas' ? ' active' : ''}`} onClick={() => setTab('consultas')}>Consultas de RH</button>
      </div>

      {tab === 'bienestar' && (
        <ChatBot
          key="bienestar"
          systemPrompt={SYS_BIENESTAR}
          welcome="Hola. Este es un espacio seguro y completamente anónimo 💚"
          chips={CHIPS_BIE}
          icon="💚"
          anonText="Tu identidad es 100% privada. Solo se registra tu departamento, nunca tu nombre."
          onSave={handleSave}
          savedKey="gb_registro_hoy"
        />
      )}

      {tab === 'consultas' && (
        <ChatBot
          key="consultas"
          systemPrompt={SYS_CONSULTAS}
          welcome="Hola. Podés consultarme sobre políticas, beneficios, vacaciones, teletrabajo y cualquier duda laboral. ¿En qué te ayudo?"
          chips={CHIPS_CON}
          icon="📋"
          anonText="Consultas confidenciales · No se asocian a tu identidad personal"
        />
      )}
    </div>
  )
}
