import { useEffect, useMemo, useState } from 'react'
import { addOrderForCurrentUser, loadChatHistory, saveChatHistory, type ChatMessage, type Order, type User } from '../storage/userStorage'
import { generateChatbotReply } from '../chat/chatbotLogic'
import { evaluateServiceConditions, AUTOMATABLE_SERVICES } from '../servicesConfig'
import type { BaseService } from '../servicesConfig'

type ChatbotProps = {
  isOpen: boolean
  onClose: () => void
  currentUser: User
  onOrdersUpdated?: (orders: Order[]) => void
}

function Chatbot({ isOpen, onClose, currentUser, onOrdersUpdated }: ChatbotProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [pendingServiceKey, setPendingServiceKey] = useState<string | null>(null)
  const [selectedService, setSelectedService] = useState<BaseService | null>(null)
  const [stage, setStage] = useState<'idle' | 'confirm-execute' | 'eligibility' | 'address' | 'payment' | 'done'>('idle')
  const [eligibilityDetails, setEligibilityDetails] = useState<ReturnType<typeof evaluateServiceConditions> | null>(null)
  const [addressChoice, setAddressChoice] = useState<'default' | 'custom'>('default')
  const [customAddress, setCustomAddress] = useState('')
  const [isPaying, setIsPaying] = useState(false)

  // Load chat history on mount
  useEffect(() => {
    if (isOpen) {
      const savedHistory = loadChatHistory(currentUser.username)
      if (savedHistory.length > 0) {
        setMessages(savedHistory)
      } else {
        // Initial greeting only if no history exists
        const greeting: ChatMessage = {
          id: crypto.randomUUID(),
          sender: 'bot',
          text: `مرحبًا يا ${currentUser.username}، معك مساعد أبشر بي. كيف أقدر أخدمك اليوم؟`,
        }
        setMessages([greeting])
      }
      setSelectedService(null)
      setPendingServiceKey(null)
      setStage('idle')
      setEligibilityDetails(null)
      setInput('')
    }
  }, [isOpen, currentUser.username])

  // Save chat history whenever messages change
  useEffect(() => {
    if (messages.length > 0) {
      saveChatHistory(currentUser.username, messages)
    }
  }, [messages, currentUser.username])

  const sendMessage = (msg: ChatMessage) => {
    setMessages((prev) => {
      const updated = [...prev, msg]
      return updated
    })
  }

  const handleUserMessage = async (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || isLoading) return

    // Add user message
    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      sender: 'user',
      text: trimmed,
    }
    sendMessage(userMsg)
    setInput('')
    setIsLoading(true)

    try {
      // Generate GPT reply
      const reply = await generateChatbotReply(trimmed, messages)

      // Add bot reply
      const botMsg: ChatMessage = {
        id: crypto.randomUUID(),
        sender: 'bot',
        text: reply.text,
      }
      sendMessage(botMsg)

      // Check if GPT wants to execute a service - but show confirmation first
      if (reply.executeServiceKey) {
        // Validate that the service key is actually automatable
        const isValidAutomatable = AUTOMATABLE_SERVICES.some((s) => s.key === reply.executeServiceKey)
        if (isValidAutomatable) {
          // Store pending service key and show confirmation
          setPendingServiceKey(reply.executeServiceKey)
          setStage('confirm-execute')
        } else {
          console.warn(`Ignoring invalid or non-automatable service key: ${reply.executeServiceKey}`)
        }
      }
    } catch (error) {
      console.error('Error generating reply:', error)
      sendMessage({
        id: crypto.randomUUID(),
        sender: 'bot',
        text: 'عذرًا، حدث خطأ في الاتصال. يرجى المحاولة مرة أخرى.',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleConfirmExecution = () => {
    if (!pendingServiceKey) return

    // Find the service in automatable services
    const service = AUTOMATABLE_SERVICES.find((s) => s.key === pendingServiceKey)
    if (!service) {
      console.error(`Service not found: ${pendingServiceKey}`)
      setPendingServiceKey(null)
      setStage('idle')
      return
    }

    setSelectedService(service)
    setPendingServiceKey(null)
    
    // Now check eligibility
    const evalResult = evaluateServiceConditions(service, currentUser.dashboard)
    setEligibilityDetails(evalResult)
    setStage('eligibility')

    if (!evalResult.passed) {
      sendMessage({
        id: crypto.randomUUID(),
        sender: 'bot',
        text: `أعتذر منك، لا يمكنك تنفيذ هذه الخدمة بسبب الشرط التالي: ${evalResult.failingCondition}`,
      })
      setSelectedService(null)
      setStage('idle')
    }
  }

  const handleCancelExecution = () => {
    setPendingServiceKey(null)
    setStage('idle')
  }

  const proceedToAddress = () => {
    setStage('address')
  }

  const startPayment = () => {
    setStage('payment')
  }

  const handlePayment = (method: string) => {
    if (!selectedService) return

    setIsPaying(true)
    setTimeout(() => {
      const orderId = `ABS-${Math.floor(Math.random() * 900000 + 100000)}`
      const order: Order = {
        id: orderId,
        serviceKey: selectedService.key,
        serviceName: selectedService.name,
        paid: true,
        status: 'تم الدفع – قيد المعالجة',
        createdAt: new Date().toLocaleString('ar-SA'),
      }
      addOrderForCurrentUser(order)
      onOrdersUpdated?.([...(currentUser.orders || []), order])
      setIsPaying(false)
      setStage('done')
      sendMessage({
        id: crypto.randomUUID(),
        sender: 'bot',
        text: `تمت عملية الدفع بنجاح عبر ${method}. رقم الطلب: ${orderId}. تقدر تتابع حالة طلبك من صفحة طلباتي.`,
      })
      setSelectedService(null)
      setStage('idle')
    }, 3000)
  }

  const eligibilityView = useMemo(() => {
    if (!eligibilityDetails || !selectedService || stage !== 'eligibility') return null
    return (
      <div className="mt-3 rounded-lg border border-primary/30 bg-white p-3 text-sm text-gray-800">
        <div className="mb-2 font-semibold text-primary">التحقق من الشروط</div>
        <ul className="space-y-1">
          {eligibilityDetails.details.map((d, idx) => (
            <li key={idx} className="flex items-center gap-2">
              <span>{d.passed ? '✅' : '❌'}</span>
              <span>{d.conditionText}</span>
            </li>
          ))}
        </ul>
        {eligibilityDetails.passed && (
          <button
            onClick={proceedToAddress}
            className="mt-3 w-full rounded-md bg-primary px-3 py-2 text-white font-semibold hover:bg-primary/90"
          >
            التالي
          </button>
        )}
      </div>
    )
  }, [eligibilityDetails, selectedService, stage])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-end bg-black/10">
      <div className="h-full w-full max-w-lg bg-white shadow-2xl border-l border-gray-100 flex flex-col">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <div>
            <p className="text-sm text-gray-500">أبشر بي</p>
            <p className="text-lg font-semibold text-primary">المساعد الرقمي</p>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-primary">
            إغلاق
          </button>
        </div>
        <div className="flex-1 space-y-2 overflow-y-auto px-4 py-3">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`max-w-[85%] rounded-lg px-3 py-2 text-sm leading-relaxed whitespace-pre-wrap ${
                m.sender === 'bot'
                  ? 'bg-primary/10 text-gray-800 self-start'
                  : 'bg-primary text-white self-end ml-auto'
              }`}
            >
              {m.text}
            </div>
          ))}
          {isLoading && (
            <div className="max-w-[85%] rounded-lg px-3 py-2 text-sm bg-primary/10 text-gray-800 self-start">
              <span className="inline-block animate-pulse">جاري الكتابة...</span>
            </div>
          )}
          {eligibilityView}

          {stage === 'confirm-execute' && pendingServiceKey && (
            <div className="rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm">
              <div className="font-semibold text-primary mb-2">تأكيد التنفيذ</div>
              <p className="mb-3 text-gray-700">هل ترغب أن أنفذ لك هذه الخدمة؟</p>
              <div className="flex gap-2">
                <button
                  onClick={handleConfirmExecution}
                  className="flex-1 rounded-md bg-primary px-3 py-2 text-white font-semibold hover:bg-primary/90"
                >
                  نعم، نفّذ الخدمة
                </button>
                <button
                  onClick={handleCancelExecution}
                  className="flex-1 rounded-md border border-primary px-3 py-2 text-primary font-semibold hover:bg-primary/10"
                >
                  لا، شكراً
                </button>
              </div>
            </div>
          )}

          {stage === 'address' && (
            <div className="rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm">
              <div className="font-semibold text-primary mb-2">اختيار العنوان</div>
              <div className="space-y-2">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="address"
                    checked={addressChoice === 'default'}
                    onChange={() => setAddressChoice('default')}
                  />
                  <span>استخدام العنوان الوطني المسجل في أبشر</span>
                </label>
                <div className="ml-6 text-gray-600 text-xs">{currentUser.nationalAddress || 'غير متوفر'}</div>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="address"
                    checked={addressChoice === 'custom'}
                    onChange={() => setAddressChoice('custom')}
                  />
                  <span>استخدام عنوان آخر</span>
                </label>
                <input
                  disabled={addressChoice !== 'custom'}
                  className="w-full rounded-md border px-3 py-2 text-sm disabled:bg-gray-100"
                  placeholder="أدخل العنوان"
                  value={customAddress}
                  onChange={(e) => setCustomAddress(e.target.value)}
                />
                <button
                  onClick={startPayment}
                  className="w-full rounded-md bg-primary px-3 py-2 text-white font-semibold hover:bg-primary/90"
                >
                  ادفع الآن
                </button>
              </div>
            </div>
          )}

          {stage === 'payment' && (
            <div className="rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm">
              <div className="font-semibold text-primary mb-2">الدفع</div>
              <p className="mb-2">المبلغ: 19 ريال</p>
              <div className="flex gap-2">
                <button
                  disabled={isPaying}
                  onClick={() => handlePayment('Apple Pay')}
                  className="flex-1 rounded-md bg-black px-3 py-2 text-white font-semibold disabled:opacity-50"
                >
                  Apple Pay
                </button>
                <button
                  disabled={isPaying}
                  onClick={() => handlePayment('Credit Card')}
                  className="flex-1 rounded-md bg-blue-600 px-3 py-2 text-white font-semibold disabled:opacity-50"
                >
                  Credit Card
                </button>
              </div>
              {isPaying && <p className="mt-2 text-primary">جاري معالجة الدفع...</p>}
            </div>
          )}
        </div>
        <div className="border-t px-4 py-3">
          <div className="flex items-center gap-2">
            <input
              className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none disabled:bg-gray-100"
              placeholder="اكتب رسالتك..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isLoading}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !isLoading) {
                  e.preventDefault()
                  handleUserMessage(input)
                }
              }}
            />
            <button
              onClick={() => handleUserMessage(input)}
              disabled={isLoading || !input.trim()}
              className="rounded-lg bg-primary px-4 py-2 text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              إرسال
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Chatbot
