import { useState } from 'react'
import Chatbot from '../components/Chatbot'
import Card from '../components/Card'
import { getCurrentUser } from '../storage/userStorage'

const serviceCards = ['المواعيد', 'العمالة', 'أفراد الأسرة', 'المركبات', 'خدماتي']

function HomePage() {
  const [chatOpen, setChatOpen] = useState(false)
  const currentUser = getCurrentUser()

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white p-4 shadow-sm border border-gray-100">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-4">
          <div className="flex-1">
            <button
              onClick={() => setChatOpen(true)}
              className="w-full rounded-xl border-2 border-primary bg-white px-4 py-3 text-right text-gray-500 hover:bg-primary/5"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm text-primary font-semibold">أبشر بي</span>
                <span className="text-xs text-gray-500">اضغط لفتح المساعد</span>
              </div>
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {serviceCards.map((title) => (
          <Card key={title} className="text-center">
            <div className="flex flex-col items-center justify-center gap-2">
              <div className="h-14 w-14 rounded-full bg-primary/10" />
              <div className="text-lg font-semibold text-primary">{title}</div>
              <p className="text-sm text-gray-600">خدمة تجريبية لعرض الشكل فقط</p>
            </div>
          </Card>
        ))}
      </div>

      {currentUser && (
        <Chatbot
          isOpen={chatOpen}
          onClose={() => setChatOpen(false)}
          currentUser={currentUser}
          onOrdersUpdated={() => {
            /* no-op; Orders page will read from storage */
          }}
        />
      )}
    </div>
  )
}

export default HomePage

