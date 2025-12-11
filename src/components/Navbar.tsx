import { Link, NavLink, useNavigate } from 'react-router-dom'
import { clearCurrentUser, getCurrentUser } from '../storage/userStorage'

const navClasses = ({ isActive }: { isActive: boolean }) =>
  `px-3 py-2 rounded-md text-sm font-semibold ${
    isActive ? 'bg-primary text-white' : 'text-primary hover:bg-primary/10'
  }`

function Navbar() {
  const navigate = useNavigate()
  const user = getCurrentUser()

  const handleLogout = () => {
    clearCurrentUser()
    navigate('/login')
  }

  return (
    <header className="bg-white shadow-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/home" className="flex items-center gap-2">
          <div className="h-10 w-10 rounded-full bg-primary/10" />
          <span className="text-lg font-bold text-primary">منصة أبشر (تجريبية)</span>
        </Link>
        <nav className="flex items-center gap-2">
          <NavLink className={navClasses} to="/home">
            الرئيسية
          </NavLink>
          <NavLink className={navClasses} to="/dashboard">
            لوحة المعلومات
          </NavLink>
          <NavLink className={navClasses} to="/orders">
            طلباتي
          </NavLink>
          <button
            onClick={handleLogout}
            className="px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 rounded-md"
          >
            تسجيل خروج
          </button>
        </nav>
      </div>
      {user && (
        <div className="bg-primary/5 text-sm text-gray-700 px-4 py-2 text-right">
          مرحبًا {user.username}
        </div>
      )}
    </header>
  )
}

export default Navbar

