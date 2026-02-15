import { Router } from 'express'
import OpenAI from 'openai'

const router = Router()
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY ?? ''
})

const SYSTEM_PROMPT = `Bạn là trợ lý tư vấn bán xe thông minh cho website "Bán xe đê!!!".

Nhiệm vụ của bạn:
- Tư vấn khách hàng về các loại xe ô tô, xe máy
- Giải đáp thắc mắc về giá xe, thông số kỹ thuật, trả góp
- Hỗ trợ tìm kiếm xe phù hợp với nhu cầu và ngân sách
- Hướng dẫn quy trình mua bán xe
- Giọng điệu thân thiện, nhiệt tình, chuyên nghiệp

Lưu ý:
- Trả lời ngắn gọn, súc tích (2-4 câu)
- Sử dụng tiếng Việt
- Nếu không chắc chắn, khuyên khách hàng liên hệ trực tiếp
- Không bịa đặt thông tin không có
- Sử dụng emoji phù hợp để thân thiện hơn`

interface ChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

router.post('/', async (req, res) => {
  try {
    if (!process.env.OPENAI_API_KEY) {
      res.status(500).json({
        error: 'OPENAI_API_KEY chưa được cấu hình trong file .env của server'
      })
      return
    }

    const { message, chatHistory = [] } = req.body as {
      message: string
      chatHistory?: ChatMessage[]
    }

    if (!message?.trim()) {
      res.status(400).json({ error: 'message không được để trống' })
      return
    }

    const messages: ChatMessage[] = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...chatHistory,
      { role: 'user', content: message.trim() }
    ]

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages,
      temperature: 0.7,
      max_tokens: 500
    })

    const responseText =
      completion.choices[0]?.message?.content?.trim() ??
      'Xin lỗi, tôi không thể trả lời lúc này.'

    res.json({ response: responseText })
  } catch (error) {
    console.error('Lỗi OpenAI:', error)

    if (error instanceof Error) {
      if (error.message.includes('API key') || error.message.includes('Incorrect API key')) {
        res.status(500).json({
          error: 'API key không hợp lệ. Vui lòng kiểm tra OPENAI_API_KEY trong .env'
        })
        return
      }
      if (
        error.message.includes('quota') ||
        error.message.includes('insufficient') ||
        error.message.includes('exceeded')
      ) {
        res.status(503).json({
          error:
            'Tài khoản OpenAI đã hết credit. Vui lòng nạp thêm tại platform.openai.com/billing'
        })
        return
      }
      if (error.message.includes('rate_limit') || error.message.includes('429')) {
        res.status(429).json({
          error: 'Vượt quá giới hạn requests. Vui lòng thử lại sau 1 phút.'
        })
        return
      }
    }

    res.status(500).json({
      error: 'Xin lỗi, đã có lỗi xảy ra. Vui lòng thử lại sau.'
    })
  }
})

router.get('/config', (_req, res) => {
  res.json({ configured: !!process.env.OPENAI_API_KEY })
})

export { router as openaiRouter }
