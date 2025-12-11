import { useEffect, useState } from 'react'
import Card from '../components/Card'
import { getCurrentUser, saveDashboard } from '../storage/userStorage'
import type { DashboardData } from '../storage/userStorage'

function DashboardPage() {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    const user = getCurrentUser()
    if (user) {
      setDashboard(user.dashboard)
    }
  }, [])

  const persist = (next: DashboardData) => {
    setDashboard(next)
    saveDashboard(next)
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
  }

  if (!dashboard) return null

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-primary">لوحة المعلومات</h1>
        {saved && <span className="text-sm text-green-600">تم الحفظ</span>}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card title="سجل الأسرة">
          <div className="flex gap-3">
            {['يوجد', 'لا يوجد'].map((opt) => (
              <label key={opt} className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                <input
                  type="radio"
                  checked={(dashboard.familyRecordExists ? 'يوجد' : 'لا يوجد') === opt}
                  onChange={() => persist({ ...dashboard, familyRecordExists: opt === 'يوجد' })}
                />
                {opt}
              </label>
            ))}
          </div>
        </Card>

        <Card title="الغرامات لدى الجهات الحكومية">
          <Counter
            value={dashboard.govFines}
            onChange={(value) => persist({ ...dashboard, govFines: value })}
          />
        </Card>

        <Card title="المخالفات المرورية">
          <Counter
            value={dashboard.trafficViolations}
            onChange={(value) => persist({ ...dashboard, trafficViolations: value })}
          />
        </Card>

        <Card title="مركبة مسجلة">
          <div className="flex gap-3">
            {['يوجد', 'لا يوجد'].map((opt) => (
              <label key={opt} className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                <input
                  type="radio"
                  checked={(dashboard.hasVehicle ? 'يوجد' : 'لا يوجد') === opt}
                  onChange={() => persist({ ...dashboard, hasVehicle: opt === 'يوجد' })}
                />
                {opt}
              </label>
            ))}
          </div>
        </Card>

        <Card title="رخصة سير">
          <div className="space-y-2">
            <div className="flex gap-3">
              {['يوجد', 'لا يوجد'].map((opt) => (
                <label key={opt} className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                  <input
                    type="radio"
                    checked={(dashboard.hasDrivingLicense ? 'يوجد' : 'لا يوجد') === opt}
                    onChange={() => {
                      const has = opt === 'يوجد'
                      persist({
                        ...dashboard,
                        hasDrivingLicense: has,
                        drivingLicenseStatus: has ? dashboard.drivingLicenseStatus : 'منتهية',
                      })
                    }}
                  />
                  {opt}
                </label>
              ))}
            </div>
            <div className="flex gap-3">
              {['سارية', 'منتهية'].map((opt) => (
                <label key={opt} className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                  <input
                    type="radio"
                    disabled={!dashboard.hasDrivingLicense}
                    checked={dashboard.drivingLicenseStatus === opt}
                    onChange={() => persist({ ...dashboard, drivingLicenseStatus: opt as DashboardData['drivingLicenseStatus'] })}
                  />
                  {opt}
                </label>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}

type CounterProps = {
  value: number
  onChange: (value: number) => void
}

function Counter({ value, onChange }: CounterProps) {
  const increment = () => onChange(value + 1)
  const decrement = () => onChange(Math.max(0, value - 1))
  return (
    <div className="flex items-center gap-3">
      <button onClick={decrement} className="rounded-md bg-primary/10 px-3 py-1 text-lg font-bold text-primary">
        −
      </button>
      <div className="min-w-[40px] text-center text-lg font-semibold">{value}</div>
      <button onClick={increment} className="rounded-md bg-primary px-3 py-1 text-lg font-bold text-white">
        +
      </button>
    </div>
  )
}

export default DashboardPage

