import { ALL_KNOWLEDGE_SERVICES, findKnowledgeServices, type KnowledgeService } from '../data/allServices'
import { getCurrentUserDashboard } from '../storage/userStorage'
import { callGPT, parseGPTResponse, type GPTMessage, type GPTResponse } from '../services/gptClient'
import type { ChatMessage } from '../storage/userStorage'

export type BotReply = {
  text: string // what to show in the chat bubble
  executeServiceKey?: string // optional automatable service key to trigger flow
}

/**
 * Generate chatbot reply using GPT
 * Uses the services knowledge base to provide context to GPT
 */
export async function generateChatbotReply(userText: string, chatHistory: ChatMessage[]): Promise<BotReply> {
  try {
    // Step 1: Find relevant services
    const matchedServices = findKnowledgeServices(userText)
    
    // Step 2: Build system prompt
    const systemPrompt = buildSystemPrompt(matchedServices)
    
    // Step 3: Build conversation history for GPT
    const messages: GPTMessage[] = [
      { role: 'system', content: systemPrompt },
      ...buildConversationMessages(chatHistory, matchedServices),
      { role: 'user', content: userText },
    ]

    // Step 4: Call GPT
    const gptResponse = await callGPT(messages)
    
    // Step 5: Parse response to extract execute tag if present
    const parsed = parseGPTResponse(gptResponse)
    
    return parsed
  } catch (error) {
    console.error('Error generating chatbot reply:', error)
    return {
      text: 'عذرًا، حدث خطأ في الاتصال. يرجى المحاولة مرة أخرى لاحقًا.',
    }
  }
}

/**
 * Build system prompt with services context
 */
function buildSystemPrompt(matchedServices: KnowledgeService[]): string {
  const automatableServiceKeys = matchedServices
    .filter((s) => s.isAutomatable && s.key)
    .map((s) => s.key!)
    .join(', ')

  const servicesContext = matchedServices
    .map((service) => {
      const automatableTag = service.isAutomatable ? ` [قابل للتنفيذ - key: ${service.key}]` : ' [غير قابل للتنفيذ - للاستفسار فقط]'
      return `
الخدمة: ${service.name}${automatableTag}
الوصف: ${service.description}
الشروط:
${service.conditions.map((c) => `- ${c}`).join('\n')}
المتطلبات:
${service.requirements.map((r) => `- ${r}`).join('\n')}
الخطوات:
${service.steps.map((s) => `- ${s}`).join('\n')}
`
    })
    .join('\n---\n')

  const automatableInstructions = automatableServiceKeys
    ? `\n\n⚠️ خدمات قابلة للتنفيذ فقط (يُسمح لك باستخدام تاغ EXECUTE_SERVICE لهذه فقط):
${matchedServices
  .filter((s) => s.isAutomatable && s.key)
  .map((s) => `- ${s.name}: key="${s.key}"`)
  .join('\n')}

⚠️ الخدمات الأخرى من القائمة أعلاه غير قابلة للتنفيذ - يُمنع منعًا باتًا استخدام تاغ EXECUTE_SERVICE لها.`
    : '\n\n⚠️ لا توجد خدمات قابلة للتنفيذ في القائمة أعلاه - يُمنع منعًا باتًا استخدام تاغ EXECUTE_SERVICE.'

  return `أنت مساعد أبشر بي (Absher-Bee)، المساعد الرقمي لمنصة أبشر الحكومية السعودية.

مهمتك:
- الإجابة بالعربية فقط
- استخدام المعلومات المتوفرة عن الخدمات فقط (لا تخترع خدمات غير موجودة)
- تنسيق الإجابات بشكل منظم وواضح

📋 تنسيق الإجابات:
عند الإجابة عن خدمة معينة، استخدم هذا التنسيق بالضبط:

1. جملة ترحيبية قصيرة عن الخدمة

2. سطر فارغ

3. ثم الأقسام التالية، كل قسم في سطر منفصل:

اسم الخدمة: [اسم الخدمة]

الوصف: [وصف الخدمة]

الشروط:
- [شرط 1]
- [شرط 2]
- ...

المتطلبات:
- [متطلب 1]
- [متطلب 2]
- ...

الخطوات:
- [خطوة 1]
- [خطوة 2]
- ...

4. سطر فارغ

5. في نهاية الإجابة، إذا كانت الخدمة قابلة للتنفيذ، اسأل:
هل ترغب أن أنفذ لك هذه الخدمة؟

6. إذا كان المستخدم يريد التنفيذ بالفعل وأجاب بنعم أو طلب التنفيذ صراحة، أضف في سطر منفصل تمامًا:
<EXECUTE_SERVICE key="اسم_المفتاح" />

⚠️ قواعد مهمة جدًا:
- استخدم تاغ EXECUTE_SERVICE فقط للخدمات القابلة للتنفيذ (isAutomatable: true)
- المفاتيح المسموحة: ${automatableServiceKeys || 'لا يوجد'}
- للخدمات غير القابلة للتنفيذ (من Excel)، اشرح المعلومات فقط ولا تستخدم تاغ EXECUTE_SERVICE أبدًا
- كل قسم في سطر منفصل مع سطر فارغ بين الأقسام
- استخدم النقاط (-) لكل بند في القوائم
${automatableInstructions}

الخدمات المتوفرة:
${servicesContext}`
}

/**
 * Build conversation messages for GPT from chat history
 */
function buildConversationMessages(chatHistory: ChatMessage[], matchedServices: KnowledgeService[]): GPTMessage[] {
  // Only include recent messages (last 10 to avoid token limits)
  const recentMessages = chatHistory.slice(-10)
  
  return recentMessages.map((msg) => ({
    role: msg.sender === 'user' ? 'user' : 'assistant',
    content: msg.text,
  })) as GPTMessage[]
}

/**
 * Legacy function - kept for backward compatibility but deprecated
 * Use generateChatbotReply instead
 * @deprecated
 */
export function matchServiceFromMessage(message: string): { key: string; name: string } | null {
  const services = findKnowledgeServices(message)
  const automatable = services.find((s) => s.isAutomatable)
  if (automatable && automatable.key) {
    return { key: automatable.key, name: automatable.name }
  }
  return null
}

/**
 * Legacy function - removed, use generateChatbotReply instead
 * @deprecated
 */
export function simulateAllamResponse(userMessage: string): string {
  console.warn('simulateAllamResponse is deprecated, use generateChatbotReply instead')
  return 'تم استلام رسالتك. ما الخدمة التي ترغب بتنفيذها؟'
}
