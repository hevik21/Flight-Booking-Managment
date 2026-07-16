import { useEffect, useState } from 'react'
import axios from 'axios'
import { Search, Plus, Filter, Plane, MapPin, Calendar } from 'lucide-react'
import FlightCard from '../components/FlightCard'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

const Flights = () => {
  const { user } = useAuth()
  const [flights, setFlights] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchParams, setSearchParams] = useState({
    from: '',
    to: '',
    date: '',
    status: ''
  })
  const [showAddForm, setShowAddForm] = useState(false)
  const [newFlight, setNewFlight] = useState({
    flightNumber: '',
    airline: '',
    from: { city: '', airport: '', code: '' },
    to: { city: '', airport: '', code: '' },
    departureDate: '',
    arrivalDate: '',
    departureTime: '',
    arrivalTime: '',
    seats: { total: 100, available: 100, booked: 0 },
    price: { economy: 0, business: 0, firstClass: 0 },
    status: 'scheduled'
  })

  useEffect(() => {
    fetchFlights()
  }, [])

  const fetchFlights = async () => {
    try {
      const { data } = await axios.get('/api/flights')
      setFlights(data)
    } catch (error) {
      toast.error('Failed to fetch flights')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (searchParams.from) params.append('from', searchParams.from)
      if (searchParams.to) params.append('to', searchParams.to)
      if (searchParams.date) params.append('date', searchParams.date)
      if (searchParams.status) params.append('status', searchParams.status)

      const { data } = await axios.get(`/api/flights?${params.toString()}`)
      setFlights(data)
    } catch (error) {
      toast.error('Search failed')
    } finally {
      setLoading(false)
    }
  }

  const handleAddFlight = async (e) => {
    e.preventDefault()
    try {
      await axios.post('/api/flights', newFlight)
      toast.success('Flight added successfully!')
      setShowAddForm(false)
      fetchFlights()
      setNewFlight({
        flightNumber: '',
        airline: '',
        from: { city: '', airport: '', code: '' },
        to: { city: '', airport: '', code: '' },
        departureDate: '',
        arrivalDate: '',
        departureTime: '',
        arrivalTime: '',
        seats: { total: 100, available: 100, booked: 0 },
        price: { economy: 0, business: 0, firstClass: 0 },
        status: 'scheduled'
      })
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add flight')
    }
  }

  const updateNewFlight = (field, value, subField = null) => {
    if (subField) {
      setNewFlight({
        ...newFlight,
        [field]: { ...newFlight[field], [subField]: value }
      })
    } else {
      setNewFlight({ ...newFlight, [field]: value })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Flights</h1>
        {(user?.role === 'admin' || user?.role === 'manager') && (
          <button
            onClick={() => setShowAddForm(true)}
            className="btn-primary flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>Add Flight</span>
          </button>
        )}
      </div>

      {/* Search Filters */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="From city..."
              value={searchParams.from}
              onChange={(e) => setSearchParams({ ...searchParams, from: e.target.value })}
              className="input-field pl-10"
            />
          </div>
          <div className="relative">
            <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="To city..."
              value={searchParams.to}
              onChange={(e) => setSearchParams({ ...searchParams, to: e.target.value })}
              className="input-field pl-10"
            />
          </div>
          <div className="relative">
            <Calendar className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <input
              type="date"
              value={searchParams.date}
              onChange={(e) => setSearchParams({ ...searchParams, date: e.target.value })}
              className="input-field pl-10"
            />
          </div>
          <div className="flex space-x-2">
            <select
              value={searchParams.status}
              onChange={(e) => setSearchParams({ ...searchParams, status: e.target.value })}
              className="input-field"
            >
              <option value="">All Status</option>
              <option value="scheduled">Scheduled</option>
              <option value="delayed">Delayed</option>
              <option value="cancelled">Cancelled</option>
              <option value="completed">Completed</option>
            </select>
            <button onClick={handleSearch} className="btn-primary px-4">
              <Search className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Flights Grid */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {flights.map((flight) => (
            <FlightCard key={flight._id} flight={flight} userRole={user?.role} />
          ))}
        </div>
      )}

      {flights.length === 0 && !loading && (
        <div className="text-center py-12">
          <Plane className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">No flights found</p>
          <p className="text-gray-400 text-sm">Try adjusting your search criteria</p>
        </div>
      )}

      {/* Add Flight Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-xl font-bold">Add New Flight</h2>
              <button onClick={() => setShowAddForm(false)} className="text-gray-500 hover:text-gray-700">
                <span className="text-2xl">&times;</span>
              </button>
            </div>

            <form onSubmit={handleAddFlight} className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Flight Number</label>
                  <input
                    type="text"
                    value={newFlight.flightNumber}
                    onChange={(e) => updateNewFlight('flightNumber', e.target.value.toUpperCase())}
                    className="input-field"
                    placeholder="e.g., AI101"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Airline</label>
                  <input
                    type="text"
                    value={newFlight.airline}
                    onChange={(e) => updateNewFlight('airline', e.target.value)}
                    className="input-field"
                    placeholder="e.g., Air India"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h4 className="font-medium text-gray-900">Departure</h4>
                  <input
                    type="text"
                    placeholder="City"
                    value={newFlight.from.city}
                    onChange={(e) => updateNewFlight('from', e.target.value, 'city')}
                    className="input-field"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Airport"
                    value={newFlight.from.airport}
                    onChange={(e) => updateNewFlight('from', e.target.value, 'airport')}
                    className="input-field"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Code (e.g., DEL)"
                    value={newFlight.from.code}
                    onChange={(e) => updateNewFlight('from', e.target.value.toUpperCase(), 'code')}
                    className="input-field"
                    required
                  />
                </div>
                <div className="space-y-3">
                  <h4 className="font-medium text-gray-900">Arrival</h4>
                  <input
                    type="text"
                    placeholder="City"
                    value={newFlight.to.city}
                    onChange={(e) => updateNewFlight('to', e.target.value, 'city')}
                    className="input-field"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Airport"
                    value={newFlight.to.airport}
                    onChange={(e) => updateNewFlight('to', e.target.value, 'airport')}
                    className="input-field"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Code (e.g., BOM)"
                    value={newFlight.to.code}
                    onChange={(e) => updateNewFlight('to', e.target.value.toUpperCase(), 'code')}
                    className="input-field"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Departure Date</label>
                  <input
                    type="date"
                    value={newFlight.departureDate}
                    onChange={(e) => updateNewFlight('departureDate', e.target.value)}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Arrival Date</label>
                  <input
                    type="date"
                    value={newFlight.arrivalDate}
                    onChange={(e) => updateNewFlight('arrivalDate', e.target.value)}
                    className="input-field"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Departure Time</label>
                  <input
                    type="time"
                    value={newFlight.departureTime}
                    onChange={(e) => updateNewFlight('departureTime', e.target.value)}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Arrival Time</label>
                  <input
                    type="time"
                    value={newFlight.arrivalTime}
                    onChange={(e) => updateNewFlight('arrivalTime', e.target.value)}
                    className="input-field"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Total Seats</label>
                <input
                  type="number"
                  value={newFlight.seats.total}
                  onChange={(e) => updateNewFlight('seats', parseInt(e.target.value), 'total')}
                  className="input-field"
                  required
                  min="1"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Economy Price</label>
                  <input
                    type="number"
                    value={newFlight.price.economy}
                    onChange={(e) => updateNewFlight('price', parseInt(e.target.value), 'economy')}
                    className="input-field"
                    required
                    min="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Business Price</label>
                  <input
                    type="number"
                    value={newFlight.price.business}
                    onChange={(e) => updateNewFlight('price', parseInt(e.target.value), 'business')}
                    className="input-field"
                    required
                    min="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">First Class Price</label>
                  <input
                    type="number"
                    value={newFlight.price.firstClass}
                    onChange={(e) => updateNewFlight('price', parseInt(e.target.value), 'firstClass')}
                    className="input-field"
                    required
                    min="0"
                  />
                </div>
              </div>

              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary flex-1">
                  Add Flight
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Flights