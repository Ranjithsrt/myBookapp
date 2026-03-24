import fetch from 'node-fetch'
import { ApiError } from '../utils/ApiError.js'
import { ApiResponse } from '../utils/ApiResponse.js'

const SYSTEM_PROMPT = 'You are BookBot, a helpful assistant for an online bookstore. Help users find books, answer questions about orders, provide recommendations, explain policies.'

export const chat = async (req, res) => {
  const { messages = [] } = req.body

  if (!process.env.CLAUDE_API_KEY) {
    return res.status(200).json(new ApiResponse(200, { text: 'BookBot is currently unavailable.' }, 'Fallback response'))
  }

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': process.env.CLAUDE_API_KEY,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json'
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 450,
      system: SYSTEM_PROMPT,
      messages
    })
  })

  if (!response.ok) {
    throw new ApiError(502, 'AI provider error')
  }

  const data = await response.json()
  const text = data?.content?.[0]?.text || 'Sorry, I could not answer that right now.'
  res.json(new ApiResponse(200, { text }, 'Bot response'))
}
