import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('gb_token')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

export default api

const GEMINI_KEY = import.meta.env.VITE_GEMINI_API_KEY || ''

export async function gemini(systemPrompt, messages, maxTokens = 400) {
  if (!GEMINI_KEY) throw new Error('Configurá VITE_GEMINI_API_KEY en el archivo .env')
  const contents = messages.map(m => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }]
  }))
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: { maxOutputTokens: maxTokens, temperature: 0.7 }
      })
    }
  )
  const data = await res.json()
  if (data.error) throw new Error(data.error.message)
  return data.candidates?.[0]?.content?.parts?.[0]?.text || ''
}
