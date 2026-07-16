import { useState } from 'react'
import { X, Plus, Minus } from 'lucide-react'
import axios from 'axios'
import toast from 'react-hot-toast'

const BookingForm = ({ flight, onClose }) => {
  const [passengers, setPassengers] = useState([{ name: '', age: '', gender: 'male', passportNumber: '' }])
  const [travelClass, setTravelClass] = useState('economy')
  const [purpose, setPurpose] = useState('business')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)

  const addPassenger = () => {
    if (passengers.length < flight.seats.available) {
      setPassengers([...passengers, { name: '', age: '', gender: 'male', passportNumber: '' }])
    } else {
      toast.error('No more seats available')
    }
  }

  const removePassenger = (index) => {
    if (passengers.length > 1) {
      setPassengers(passengers.filter((_, i) => i !== index))
    }
  }

  const updatePassenger = (index, field, value) => {
    const updated = [...passengers]
    updated[index][field] = value
    setPassengers(updated)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      await axios.post('/api/bookings', {
        flightId: flight._id,
        passengers,
        travelClass,
        purpose,
        travelDate: flight.departureDate,
        notes
      })
      toast.success('Booking created successfully!')
      onClose()
      window.location.reload()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Booking failed')
    } finally {
      setLoading(false)
    }
  }

  const totalAmount = flight.price[travelClass] * passengers.length

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-xl font-bold">Book Flight {flight.flightNumber}</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Travel Class</label>
            <select 
              value={travelClass} 
              onChange={(e) => setTravelClass(e.target.value)}
              className="input-field"
            >
              <option value="economy">Economy - ${flight.price.economy}</option>
              <option value="business">Business - ${flight.price.business}</option>
              <option value="firstClass">First Class - ${flight.price.firstClass}</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Travel Purpose</label>
            <select 
              value={purpose} 
              onChange={(e) => setPurpose(e.target.value)}
              className="input-field"
            >
              <option value="business">Business</option>
              <option value="conference">Conference</option>
              <option value="training">Training</option>
              <option value="client-meeting">Client Meeting</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <div className="flex justify-between items-center mb-4">
              <label className="block text-sm font-medium text-gray-700">Passengers</label>
              <button 
                type="button" 
                onClick={addPassenger}
                className="flex items-center space-x-1 text-blue-600 hover:text-blue-700"
              >
                <Plus className="h-4 w-4" />
                <span>Add Passenger</span>
              </button>
            </div>

            <div className="space-y-4">
              {passengers.map((passenger, index) => (
                <div key={index} className="bg-gray-50 p-4 rounded-lg space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-sm">Passenger {index + 1}</span>
                    {passengers.length > 1 && (
                      <button 
                        type="button"
                        onClick={() => removePassenger(index)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Full Name"
                      value={passenger.name}
                      onChange={(e) => updatePassenger(index, 'name', e.target.value)}
                      className="input-field"
                      required
                    />
                    <input
                      type="number"
                      placeholder="Age"
                      value={passenger.age}
                      onChange={(e) => updatePassenger(index, 'age', e.target.value)}
                      className="input-field"
                      required
                      min="1"
                      max="120"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={passenger.gender}
                      onChange={(e) => updatePassenger(index, 'gender', e.target.value)}
                      className="input-field"
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Passport Number"
                      value={passenger.passportNumber}
                      onChange={(e) => updatePassenger(index, 'passportNumber', e.target.value)}
                      className="input-field"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Notes (Optional)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="input-field"
              rows="3"
              placeholder="Any special requirements..."
            />
          </div>

          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="flex justify-between items-center text-lg font-bold">
              <span>Total Amount:</span>
              <span className="text-blue-600">${totalAmount}</span>
            </div>
            <p className="text-sm text-gray-600 mt-1">
              {passengers.length} passenger(s) × ${flight.price[travelClass]} ({travelClass})
            </p>
          </div>

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary flex-1"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex-1 disabled:opacity-50"
            >
              {loading ? 'Processing...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default BookingForm