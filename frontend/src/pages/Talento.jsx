import ChatBot from '../components/chat/ChatBot'

const SYS = `Eres el asistente de Recursos Humanos de Garnier & Garnier, empresa costarricense inmobiliaria (Enhancing Land). Respondés consultas sobre: vacaciones (2 semanas/año según Código de Trabajo CR), teletrabajo, beneficios, permisos, aguinaldo, liquidaciones, incapacidades, políticas laborales. Amable, claro, máximo 2 párrafos.`
const CHIPS = ['¿Cuántos días de vacaciones me corresponden?','¿Cómo funciona el teletrabajo?','¿Cuáles son mis beneficios?','¿Cómo solicito un permiso?','¿Cómo funciona el aguinaldo?']

export default function Talento() {
  return (
    <div className="page">
      <div className="page-title">Talento</div>
      <div className="page-sub">Consultas de RH · Política, beneficios, vacaciones y trámites · Confidencial</div>
      <ChatBot systemPrompt={SYS} welcome="Hola. ¿En qué te puedo ayudar hoy?" chips={CHIPS} icon="📋" anonText="Consultas confidenciales · No se asocian a tu identidad personal"/>
    </div>
  )
}
