import { useEffect, useState } from 'react'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import { BookOpen, CheckCircle, XCircle, Clock, AlertCircle, Eye, Ban, Plane } from 'lucide-react'
import toast from 'react-hot-toast'

const Bookings = () => {
  const { user } = useAuth()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    fetchBookings()
  }, [])

  const fetchBookings = async () => {
    try {
      const { data } = await axios.get('/api/bookings')
      setBookings(data)
    } catch (error) {
      toast.error('Failed to fetch bookings')
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return

    try {
      await axios.put(`/api/bookings/${id}/cancel`)
      toast.success('Booking cancelled successfully')
      fetchBookings()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel booking')
    }
  }

  const handleApprove = async (id, status) => {
    try {
      await axios.put(`/api/bookings/${id}/status`, { approvalStatus: status })
      toast.success(`Booking ${status} successfully`)
      fetchBookings()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update status')
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'confirmed': return <CheckCircle className="h-5 w-5 text-green-600" />
      case 'cancelled': return <XCircle className="h-5 w-5 text-red-600" />
      case 'pending': return <Clock className="h-5 w-5 text-yellow-600" />
      default: return <AlertCircle className="h-5 w-5 text-gray-600" />
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-800'
      case 'cancelled': return 'bg-red-100 text-red-800'
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getApprovalColor = (status) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800'
      case 'rejected': return 'bg-red-100 text-red-800'
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const filteredBookings = filter === 'all' 
    ? bookings 
    : bookings.filter(b => b.status === filter || b.approvalStatus === filter)

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">My Bookings</h1>
        <div className="flex space-x-2">
          {['all', 'pending', 'confirmed', 'cancelled'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium capitalize ${
                filter === f 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="table-header">Booking ID</th>
                <th className="table-header">Flight</th>
                <th className="table-header">Passengers</th>
                <th className="table-header">Class</th>
                <th className="table-header">Travel Date</th>
                <th className="table-header">Amount</th>
                <th className="table-header">Status</th>
                <th className="table-header">Approval</th>
                {(user?.role === 'admin' || user?.role === 'manager') && <th className="table-header">Actions</th>}
                <th className="table-header">User Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredBookings.map((booking) => (
                <tr key={booking._id} className="hover:bg-gray-50">
                  <td className="table-cell font-medium text-blue-600">{booking.bookingId}</td>
                  <td className="table-cell">
                    <div>
                      <p className="font-medium">{booking.flight?.flightNumber}</p>
                      <p className="text-xs text-gray-500">{booking.flight?.airline}</p>
                      <p className="text-xs text-gray-400">{booking.flight?.from?.city} → {booking.flight?.to?.city}</p>
                    </div>
                  </td>
                  <td className="table-cell">
                    <div className="space-y-1">
                      {booking.passengers.map((p, i) => (
                        <p key={i} className="text-xs text-gray-600">{p.name} ({p.age}y, {p.gender})</p>
                      ))}
                    </div>
                  </td>
                  <td className="table-cell">
                    <span className="capitalize text-sm">{booking.travelClass}</span>
                  </td>
                  <td className="table-cell">
                    {new Date(booking.travelDate).toLocaleDateString()}
                  </td>
                  <td className="table-cell font-medium">${booking.totalAmount}</td>
                  <td className="table-cell">
                    <span className={`inline-flex items-center space-x-1 px-2 py-1 text-xs rounded-full ${getStatusColor(booking.status)}`}>
                      {getStatusIcon(booking.status)}
                      <span className="capitalize">{booking.status}</span>
                    </span>
                  </td>
                  <td className="table-cell">
                    <span className={`inline-flex px-2 py-1 text-xs rounded-full capitalize ${getApprovalColor(booking.approvalStatus)}`}>
                      {booking.approvalStatus}
                    </span>
                  </td>
                  {(user?.role === 'admin' || user?.role === 'manager') && (
                    <td className="table-cell">
                      {booking.approvalStatus === 'pending' && (
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleApprove(booking._id, 'approved')}
                            className="text-green-600 hover:text-green-800"
                            title="Approve"
                          >
                            <CheckCircle className="h-5 w-5" />
                          </button>
                          <button
                            onClick={() => handleApprove(booking._id, 'rejected')}
                            className="text-red-600 hover:text-red-800"
                            title="Reject"
                          >
                            <XCircle className="h-5 w-5" />
                          </button>
                        </div>
                      )}
                    </td>
                  )}
                  <td className="table-cell">
                    {booking.status !== 'cancelled' && booking.status !== 'completed' && (
                      <button
                        onClick={() => handleCancel(booking._id)}
                        className="text-red-600 hover:text-red-800"
                        title="Cancel Booking"
                      >
                        <Ban className="h-5 w-5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredBookings.length === 0 && (
            <div className="text-center py-12">
              <BookOpen className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">No bookings found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Bookings