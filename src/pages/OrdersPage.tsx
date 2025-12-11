import { getCurrentUser } from '../storage/userStorage'
import Card from '../components/Card'

function OrdersPage() {
  const user = getCurrentUser()

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-primary">طلباتي</h1>
      <Card>
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse text-sm">
            <thead>
              <tr className="bg-primary/10">
                {['رقم الطلب', 'الخدمة', 'حالة الدفع', 'حالة الطلب', 'تاريخ الطلب'].map((h) => (
                  <th key={h} className="border border-gray-200 px-3 py-2 text-right font-semibold text-gray-800">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {user?.orders?.length ? (
                user.orders.map((order) => (
                  <tr key={order.id} className="odd:bg-white even:bg-primary/5">
                    <td className="border border-gray-200 px-3 py-2">{order.id}</td>
                    <td className="border border-gray-200 px-3 py-2">{order.serviceName}</td>
                    <td className="border border-gray-200 px-3 py-2">{order.paid ? 'مدفوع' : 'غير مدفوع'}</td>
                    <td className="border border-gray-200 px-3 py-2">{order.status}</td>
                    <td className="border border-gray-200 px-3 py-2">{order.createdAt}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-3 py-4 text-center text-gray-600">
                    لا توجد طلبات حتى الآن.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

export default OrdersPage

