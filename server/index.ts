import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { openaiRouter } from './routes/openai.js'

const app = express()
const PORT = process.env.PORT ?? 4000

app.use(cors({ origin: ['http://localhost:3000', 'http://localhost:3001', 'http://127.0.0.1:3000', 'http://127.0.0.1:3001'] }))
app.use(express.json())

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

app.use('/api/chat', openaiRouter)

app.listen(PORT, () => {
  console.log(`🚀 Server đang chạy tại http://localhost:${PORT}`)
  console.log(`   - Health: http://localhost:${PORT}/health`)
  console.log(`   - Chat:   http://localhost:${PORT}/api/chat`)
})
