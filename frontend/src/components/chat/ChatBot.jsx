import { useState, useRef, useEffect } from 'react'
import { gemini } from '../../services/api'
import api from '../../services/api'

function TypingBubble({ icon }) {
  return (
    <div className="msg msg-bot">
      <div className="msg-av">{icon}</div>
      <div className="bub bub-bot" style={{ display: 'flex', gap: 4, alignItems: 'center', padding: '10px 14px' }}>
        <div className="tdot"/><div className="tdot"/><div className="tdot"/>
      </div>
    </div>
  )
}

export default function ChatBot({ systemPrompt, welcome, chips = [], icon = '💚', anonText, onSave, savedKey }) {
  const [msgs, setMsgs]     = useState([])
  const [hist, setHist]     = useState([])
  const [input, setInput]   = useState('')
  const [busy, setBusy]     = useState(false)
  const [done, setDone]     = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    // Check if already done today (for bienestar)
    if (savedKey && localStorage.getItem(savedKey) === new Date().toDateString()) {
      setDone(true)
      setMsgs([{ role: 'bot', text: '✅ Ya registraste tu estado hoy. Tu respuesta está guardada de forma anónima. ¡Volvé mañana! 🌿' }])
      return
    }
    const t1 = setTimeout(() => {
      setMsgs([{ role: 'bot', text: welcome }])
      if (chips.length) {
        setTimeout(() => setMsgs(p => [...p, { role: 'bot', text: '¿Cómo te sentiste hoy? Contame con tus palabras, sin apuro.', chips }]), 700)
      }
    }, 300)
    return () => clearTimeout(t1)
  }, [])

  useEffect(() => { if (ref.current) ref.current.scrollTop = ref.current.scrollHeight }, [msgs, busy])

  async function send(text) {
    const t = text || input.trim()
    if (!t || done || busy) return
    setInput('')
    setMsgs(p => [...p.map(m => ({ ...m, chips: undefined })), { role: 'user', text: t }])
    setBusy(true)
    const newHist = [...hist, { role: 'user', content: t }]
    setHist(newHist)
    try {
      const full = await gemini(systemPrompt, newHist, 350)
      const match = full.match(/REGISTRO_LISTO:([\s\S]*?\})\s*$/) || full.match(/REGISTRO_LISTO:(\{[\s\S]*?\})/)
      if (match) {
        const visible = full.replace(/REGISTRO_LISTO:[\s\S]*$/, '').trim()
        setHist(p => [...p, { role: 'assistant', content: full }])
        setBusy(false)
        if (visible) setMsgs(p => [...p, { role: 'bot', text: visible }])
        setDone(true)
        setTimeout(async () => {
          setBusy(true)
          try {
            const data = JSON.parse(match[1])
            if (onSave) await onSave(data)
            if (savedKey) localStorage.setItem(savedKey, new Date().toDateString())
            setMsgs(p => [...p, { role: 'bot', text: '✅ Tu registro fue guardado de forma anónima. Solo tu departamento aparece en los reportes — tu identidad permanece completamente privada. ¡Hasta mañana! 🌿' }])
          } catch {
            setMsgs(p => [...p, { role: 'bot', text: '✅ Registro procesado. ¡Gracias por participar! 🌿' }])
          }
          setBusy(false)
        }, 600)
      } else {
        setHist(p => [...p, { role: 'assistant', content: full }])
        setMsgs(p => [...p, { role: 'bot', text: full }])
        setBusy(false)
      }
    } catch (e) {
      setMsgs(p => [...p, { role: 'bot', text: `Error: ${e.message}` }])
      setBusy(false)
    }
  }

  return (
    <div className="chat-wrap">
      <div className="chat-head">
        <div className="chat-head-av">{icon}</div>
        <div>
          <div className="chat-head-name">Asistente de Bienestar · Garnier</div>
          <div className="chat-head-status"><div className="online-dot"/><span>En línea · Anónimo</span></div>
        </div>
      </div>
      {anonText && <div className="anon-bar">🔒 {anonText}</div>}
      <div className="msgs" ref={ref}>
        {msgs.map((m, i) => (
          <div key={i} className={`msg ${m.role === 'bot' ? 'msg-bot' : 'msg-user'}`}>
            {m.role === 'bot' ? (
              <>
                <div className="msg-av">{icon}</div>
                <div>
                  <div className="bub bub-bot" dangerouslySetInnerHTML={{ __html: m.text.replace(/\n\n/g,'<br><br>').replace(/\n/g,'<br>') }}/>
                  {m.chips?.length > 0 && (
                    <div className="chip-row">{m.chips.map(c => <button key={c} className="btn-pill" onClick={() => send(c)}>{c}</button>)}</div>
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="msg-av msg-av-user">YO</div>
                <div className="bub bub-user">{m.text}</div>
              </>
            )}
          </div>
        ))}
        {busy && <TypingBubble icon={icon}/>}
      </div>
      <div className="chat-in-row">
        <input className="chat-inp" value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} placeholder="Escribí tu mensaje..." disabled={busy || done} autoComplete="off"/>
        <button className="send-btn" onClick={() => send()} disabled={busy || done || !input.trim()} aria-label="Enviar">
          <svg viewBox="0 0 24 24" width="13" height="13" fill="#0D2318"><path d="M2 21l21-9L2 3v7l15 2-15 2v7z"/></svg>
        </button>
      </div>
    </div>
  )
}
