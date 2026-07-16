import { useEffect, useState } from 'react'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import { 
  Users, Plane, BookOpen, TrendingUp, Shield, 
  Trash2, Edit, UserPlus, CheckCircle, XCircle 
} from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'
import toast from 'react-hot-toast'

const AdminPanel = () => {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('overview')
  const [users, setUsers] = useState([])
  const [flights, setFlights] = useState([])
  const [bookings, setBookings] = useState([])
  const [stats, setStats] = useState({
    userStats: {},
    flightStats: {},
    bookingStats: {}
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAllData()
  }, [])

  const fetchAllData = async () => {
    try {
      const [usersRes, flightsRes, bookingsRes, userStatsRes, flightStatsRes, bookingStatsRes] = await Promise.all([
        axios.get('/api/users'),
        axios.get('/api/flights'),
        axios.get('/api/bookings'),
        axios.get('/api/users/stats/overview'),
        axios.get('/api/flights/stats/overview'),
        axios.get('/api/bookings/stats/overview')
      ])

      setUsers(usersRes.data)
      setFlights(flightsRes.data)
      setBookings(bookingsRes.data)
      setStats({
        userStats: userStatsRes.data,
        flightStats: flightStatsRes.data,
        bookingStats: bookingStatsRes.data
      })
    } catch (error) {
      toast.error('Failed to fetch admin data')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Delete this user?')) return
    try {
      await axios.delete(`/api/users/${id}`)
      toast.success('User deleted')
      fetchAllData()
    } catch (error) {
      toast.error('Failed to delete user')
    }
  }

  const handleDeleteFlight = async (id) => {
    if (!window.confirm('Delete this flight?')) return
    try {
      await axios.delete(`/api/flights/${id}`)
      toast.success('Flight deleted')
      fetchAllData()
    } catch (error) {
      toast.error('Failed to delete flight')
    }
  }

  const handleUpdateUserRole = async (id, newRole) => {
    try {
      await axios.put(`/api/users/${id}`, { role: newRole })
      toast.success('User role updated')
      fetchAllData()
    } catch (error) {
      toast.error('Failed to update role')
    }
  }

  const roleData = stats.userStats.usersByRole?.map(item => ({
    name: item._id.charAt(0).toUpperCase() + item._id.slice(1),
    count: item.count
  })) || []

  const deptData = stats.userStats.usersByDepartment?.map(item => ({
    name: item._id,
    count: item.count
  })) || []

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: TrendingUp },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'flights', label: 'Flights', icon: Plane },
    { id: 'bookings', label: 'Bookings', icon: BookOpen },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3">
        <Shield className="h-8 w-8 text-blue-600" />
        <h1 className="text-3xl font-bold text-gray-900">Admin Panel</h1>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 border-b border-gray-200">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center space-x-2 px-4 py-3 border-b-2 font-medium ${
              activeTab === tab.id
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <tab.icon className="h-4 w-4" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="card bg-blue-50">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-600 font-medium">Total Users</p>
                  <p className="text-3xl font-bold text-blue-900">{stats.userStats.totalUsers}</p>
                  <p className="text-xs text-blue-500">{stats.userStats.activeUsers} active</p>
                </div>
                <Users className="h-10 w-10 text-blue-400" />
              </div>
            </div>
            <div className="card bg-green-50">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-600 font-medium">Total Flights</p>
                  <p className="text-3xl font-bold text-green-900">{stats.flightStats.totalFlights}</p>
                  <p className="text-xs text-green-500">{stats.flightStats.activeFlights} active</p>
                </div>
                <Plane className="h-10 w-10 text-green-400" />
              </div>
            </div>
            <div className="card bg-purple-50">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-purple-600 font-medium">Total Bookings</p>
                  <p className="text-3xl font-bold text-purple-900">{stats.bookingStats.totalBookings}</p>
                  <p className="text-xs text-purple-500">${stats.bookingStats.totalRevenue?.toLocaleString()} revenue</p>
                </div>
                <BookOpen className="h-10 w-10 text-purple-400" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card">
              <h3 className="text-lg font-bold mb-4">Users by Role</h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={roleData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#3B82F6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="card">
              <h3 className="text-lg font-bold mb-4">Users by Department</h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={deptData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#10B981" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="table-header">Name</th>
                  <th className="table-header">Email</th>
                  <th className="table-header">Department</th>
                  <th className="table-header">Role</th>
                  <th className="table-header">Status</th>
                  <th className="table-header">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-gray-50">
                    <td className="table-cell font-medium">{u.name}</td>
                    <td className="table-cell">{u.email}</td>
                    <td className="table-cell">{u.department}</td>
                    <td className="table-cell">
                      <select
                        value={u.role}
                        onChange={(e) => handleUpdateUserRole(u._id, e.target.value)}
                        className="text-sm border rounded px-2 py-1"
                        disabled={u._id === user._id}
                      >
                        <option value="employee">Employee</option>
                        <option value="manager">Manager</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="table-cell">
                      <span className={`inline-flex px-2 py-1 text-xs rounded-full ${
                        u.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {u.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="table-cell">
                      <button
                        onClick={() => handleDeleteUser(u._id)}
                        className="text-red-600 hover:text-red-800"
                        disabled={u._id === user._id}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Flights Tab */}
      {activeTab === 'flights' && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="table-header">Flight</th>
                  <th className="table-header">Route</th>
                  <th className="table-header">Date</th>
                  <th className="table-header">Seats</th>
                  <th className="table-header">Status</th>
                  <th className="table-header">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {flights.map((flight) => (
                  <tr key={flight._id} className="hover:bg-gray-50">
                    <td className="table-cell">
                      <p className="font-medium">{flight.flightNumber}</p>
                      <p className="text-xs text-gray-500">{flight.airline}</p>
                    </td>
                    <td className="table-cell">
                      <p className="text-sm">{flight.from?.city} ({flight.from?.code})</p>
                      <p className="text-xs text-gray-400">→ {flight.to?.city} ({flight.to?.code})</p>
                    </td>
                    <td className="table-cell">
                      <p className="text-sm">{new Date(flight.departureDate).toLocaleDateString()}</p>
                      <p className="text-xs text-gray-500">{flight.departureTime}</p>
                    </td>
                    <td className="table-cell">
                      <p className="text-sm">{flight.seats?.available} / {flight.seats?.total} available</p>
                      <p className="text-xs text-gray-500">{flight.seats?.booked} booked</p>
                    </td>
                    <td className="table-cell">
                      <span className={`inline-flex px-2 py-1 text-xs rounded-full capitalize ${
                        flight.status === 'scheduled' ? 'bg-green-100 text-green-800' :
                        flight.status === 'delayed' ? 'bg-yellow-100 text-yellow-800' :
                        flight.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {flight.status}
                      </span>
                    </td>
                    <td className="table-cell">
                      <button
                        onClick={() => handleDeleteFlight(flight._id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Bookings Tab */}
      {activeTab === 'bookings' && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="table-header">Booking ID</th>
                  <th className="table-header">User</th>
                  <th className="table-header">Flight</th>
                  <th className="table-header">Amount</th>
                  <th className="table-header">Status</th>
                  <th className="table-header">Approval</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {bookings.map((booking) => (
                  <tr key={booking._id} className="hover:bg-gray-50">
                    <td className="table-cell font-medium text-blue-600">{booking.bookingId}</td>
                    <td className="table-cell">
                      <p className="font-medium">{booking.user?.name}</p>
                      <p className="text-xs text-gray-500">{booking.user?.email}</p>
                    </td>
                    <td className="table-cell">
                      <p className="font-medium">{booking.flight?.flightNumber}</p>
                      <p className="text-xs text-gray-500">{booking.flight?.from?.city} → {booking.flight?.to?.city}</p>
                    </td>
                    <td className="table-cell font-medium">${booking.totalAmount}</td>
                    <td className="table-cell">
                      <span className={`inline-flex px-2 py-1 text-xs rounded-full capitalize ${
                        booking.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                        booking.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {booking.status}
                      </span>
                    </td>
                    <td className="table-cell">
                      <span className={`inline-flex px-2 py-1 text-xs rounded-full capitalize ${
                        booking.approvalStatus === 'approved' ? 'bg-green-100 text-green-800' :
                        booking.approvalStatus === 'rejected' ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {booking.approvalStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminPanel