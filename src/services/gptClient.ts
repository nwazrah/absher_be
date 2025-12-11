const API_URL = 'https://api.openai.com/v1/chat/completions'

export type GPTMessage = {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface GPTResponse {
  text: string
  executeServiceKey?: string
}

/**
 * Call OpenAI GPT API
 * Requires VITE_OPENAI_API_KEY to be set in .env.local
 */
export async function callGPT(messages: GPTMessage[]): Promise<string> {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY

  if (!apiKey) {
    console.error('VITE_OPENAI_API_KEY is not set')
    throw new Error('API key not configured. Please set VITE_OPENAI_API_KEY in .env.local')
  }

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: messages,
        temperature: 0.7,
        max_tokens: 1000,
      }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      console.error('GPT API error:', response.status, errorData)
      throw new Error(`GPT API error: ${response.status} ${errorData.error?.message || response.statusText}`)
    }

    const data = await response.json()
    const content = data.choices?.[0]?.message?.content

    if (!content) {
      throw new Error('No content in GPT response')
    }

    return content
  } catch (error) {
    console.error('Error calling GPT API:', error)
    if (error instanceof Error) {
      throw error
    }
    throw new Error('Failed to call GPT API')
  }
}

/**
 * Parse GPT response to extract execute service tag if present
 */
export function parseGPTResponse(response: string): GPTResponse {
  // Look for <EXECUTE_SERVICE key="..." />
  const executeMatch = response.match(/<EXECUTE_SERVICE\s+key="([^"]+)"\s*\/>/i)

  if (executeMatch) {
    const serviceKey = executeMatch[1]
    // Remove the tag from the response text
    const cleanedText = response.replace(/<EXECUTE_SERVICE\s+key="[^"]+"\s*\/>\s*/gi, '').trim()
    return {
      text: cleanedText,
      executeServiceKey: serviceKey,
    }
  }

  return {
    text: response.trim(),
  }
}

