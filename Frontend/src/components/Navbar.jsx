import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Plane, User, LogOut, LayoutDashboard, Calendar, BookOpen, Shield } from 'lucide-react'

const Navbar = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  if (!user) return null

  return (
    <nav className="bg-white shadow-lg border-b border-gray-200">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-2 text-blue-600 font-bold text-xl">
            <Plane className="h-6 w-6" />
            <span>FlightBook Pro</span>
          </Link>

          <div className="flex items-center space-x-6">
            <Link to="/" className="flex items-center space-x-1 text-gray-600 hover:text-blue-600 transition-colors">
              <LayoutDashboard className="h-4 w-4" />
              <span>Dashboard</span>
            </Link>
            <Link to="/flights" className="flex items-center space-x-1 text-gray-600 hover:text-blue-600 transition-colors">
              <Plane className="h-4 w-4" />
              <span>Flights</span>
            </Link>
            <Link to="/bookings" className="flex items-center space-x-1 text-gray-600 hover:text-blue-600 transition-colors">
              <BookOpen className="h-4 w-4" />
              <span>My Bookings</span>
            </Link>
            
            {(user.role === 'admin' || user.role === 'manager') && (
              <Link to="/admin" className="flex items-center space-x-1 text-gray-600 hover:text-blue-600 transition-colors">
                <Shield className="h-4 w-4" />
                <span>Admin</span>
              </Link>
            )}

            <div className="flex items-center space-x-4 ml-4 border-l pl-4">
              <Link to="/profile" className="flex items-center space-x-1 text-gray-600 hover:text-blue-600">
                <User className="h-4 w-4" />
                <span className="text-sm">{user.name}</span>
                <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full capitalize">
                  {user.role}
                </span>
              </Link>
              <button 
                onClick={handleLogout}
                className="flex items-center space-x-1 text-red-600 hover:text-red-700"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar