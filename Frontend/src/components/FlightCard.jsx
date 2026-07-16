import { useState } from 'react'
import { Plane, Clock, Users, DollarSign, MapPin, Calendar } from 'lucide-react'
import BookingForm from './BookingForm'

const FlightCard = ({ flight, userRole }) => {
  const [showBookingForm, setShowBookingForm] = useState(false)

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  return (
    <div className="card hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div>
          <div className="flex items-center space-x-2 mb-1">
            <Plane className="h-5 w-5 text-blue-600" />
            <h3 className="text-lg font-bold text-gray-900">{flight.flightNumber}</h3>
            <span className="text-sm text-gray-500">({flight.airline})</span>
          </div>
          <span className={`inline-flex px-2 py-1 text-xs rounded-full ${
            flight.status === 'scheduled' ? 'bg-green-100 text-green-800' :
            flight.status === 'delayed' ? 'bg-yellow-100 text-yellow-800' :
            flight.status === 'cancelled' ? 'bg-red-100 text-red-800' :
            'bg-gray-100 text-gray-800'
          }`}>
            {flight.status.charAt(0).toUpperCase() + flight.status.slice(1)}
          </span>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-blue-600">${flight.price.economy}</p>
          <p className="text-xs text-gray-500">Starting from</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="space-y-2">
          <div className="flex items-center space-x-2 text-gray-600">
            <MapPin className="h-4 w-4" />
            <div>
              <p className="font-semibold">{flight.from.city}</p>
              <p className="text-xs text-gray-500">{flight.from.airport} ({flight.from.code})</p>
            </div>
          </div>
          <div className="flex items-center space-x-2 text-gray-600">
            <Calendar className="h-4 w-4" />
            <span className="text-sm">{formatDate(flight.departureDate)}</span>
          </div>
          <div className="flex items-center space-x-2 text-gray-600">
            <Clock className="h-4 w-4" />
            <span className="text-sm font-medium">{flight.departureTime}</span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center space-x-2 text-gray-600">
            <MapPin className="h-4 w-4" />
            <div>
              <p className="font-semibold">{flight.to.city}</p>
              <p className="text-xs text-gray-500">{flight.to.airport} ({flight.to.code})</p>
            </div>
          </div>
          <div className="flex items-center space-x-2 text-gray-600">
            <Calendar className="h-4 w-4" />
            <span className="text-sm">{formatDate(flight.arrivalDate)}</span>
          </div>
          <div className="flex items-center space-x-2 text-gray-600">
            <Clock className="h-4 w-4" />
            <span className="text-sm font-medium">{flight.arrivalTime}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <div className="flex items-center space-x-4 text-sm text-gray-600">
          <span className="flex items-center space-x-1">
            <Users className="h-4 w-4" />
            <span>{flight.seats.available} seats available</span>
          </span>
        </div>
        <div className="flex space-x-2">
          <div className="text-xs text-gray-500 space-x-2">
            <span>Economy: ${flight.price.economy}</span>
            <span>Business: ${flight.price.business}</span>
            <span>First: ${flight.price.firstClass}</span>
          </div>
        </div>
      </div>

      {flight.status === 'scheduled' && flight.seats.available > 0 && (
        <button
          onClick={() => setShowBookingForm(true)}
          className="btn-primary w-full mt-4"
        >
          Book Now
        </button>
      )}

      {showBookingForm && (
        <BookingForm 
          flight={flight} 
          onClose={() => setShowBookingForm(false)} 
        />
      )}
    </div>
  )
}

export default FlightCard