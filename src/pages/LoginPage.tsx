import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  defaultDashboard,
  getCurrentUser,
  getUsers,
  setCurrentUser,
  upsertUser,
} from '../storage/userStorage'
import type { User } from '../storage/userStorage'

type Mode = 'login' | 'register'

function LoginPage() {
  const navigate = useNavigate()
  const [mode, setMode] = useState<Mode>('login')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [nationalAddress, setNationalAddress] = useState('')
  const [error, setError] = useState<string | null>(null)

  const isRegister = mode === 'register'

  useEffect(() => {
    if (getCurrentUser()) {
      navigate('/home', { replace: true })
    }
  }, [navigate])

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    const users = getUsers()

    if (isRegister) {
      if (password !== confirmPassword) {
        setError('كلمتا المرور غير متطابقتين')
        return
      }
      const existing = users.find((u) => u.username === username)
      if (existing) {
        setError('اسم المستخدم مستخدم من قبل')
        return
      }
      const newUser: User = {
        username,
        password,
        nationalAddress,
        dashboard: { ...defaultDashboard },
        orders: [],
      }
      upsertUser(newUser)
      setCurrentUser(username)
      navigate('/home')
      return
    }

    const user = users.find((u) => u.username === username && u.password === password)
    if (!user) {
      setError('بيانات الدخول غير صحيحة')
      return
    }
    setCurrentUser(username)
    navigate('/home')
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-start bg-muted px-4 py-10">
      <div className="mb-6 flex items-center gap-3">
        <div className="h-12 w-12 rounded-full bg-primary/20" />
        <div className="text-left">
          <p className="text-sm text-gray-600">منصة أبشر (نسخة تجريبية)</p>
          <h1 className="text-2xl font-bold text-primary">{isRegister ? 'تسجيل جديد' : 'تسجيل الدخول'}</h1>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-md border border-gray-100"
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-semibold text-gray-700">اسم المستخدم أو رقم الهوية</label>
            <input
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-primary focus:outline-none"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold text-gray-700">كلمة المرور</label>
            <input
              type="password"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-primary focus:outline-none"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {isRegister && (
            <>
              <div>
                <label className="mb-1 block text-sm font-semibold text-gray-700">تأكيد كلمة المرور</label>
                <input
                  type="password"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-primary focus:outline-none"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-semibold text-gray-700">العنوان الوطني</label>
                <input
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-primary focus:outline-none"
                  value={nationalAddress}
                  onChange={(e) => setNationalAddress(e.target.value)}
                  required
                />
              </div>
            </>
          )}

          {error && <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}

          <button
            type="submit"
            className="w-full rounded-lg bg-primary px-4 py-2 text-white font-semibold hover:bg-primary/90 transition"
          >
            {isRegister ? 'إنشاء حساب' : 'تسجيل الدخول'}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode(isRegister ? 'login' : 'register')
              setError(null)
            }}
            className="w-full rounded-lg border border-primary px-4 py-2 text-primary font-semibold hover:bg-primary/5 transition"
          >
            {isRegister ? 'العودة لتسجيل الدخول' : 'مستخدم جديد؟'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default LoginPage

