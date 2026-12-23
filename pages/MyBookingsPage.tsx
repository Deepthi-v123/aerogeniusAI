import React from 'react';
import useLocalStorage from '../hooks/useLocalStorage';
import { Booking } from '../types';
import { Link } from 'react-router-dom';
import { Plane, Calendar, Users, Armchair, CreditCard } from 'lucide-react';

const BookingCard: React.FC<{ booking: Booking }> = ({ booking }) => {
    return (
        <div className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden">
            <div className="p-4 bg-primary text-white flex justify-between items-center">
                <div>
                    <p className="font-bold text-xl">{booking.flight.departure.city} to {booking.flight.arrival.city}</p>
                    <p className="text-sm opacity-80">Booking ID: {booking.id.slice(0, 8).toUpperCase()}</p>
                </div>
                <img src={booking.flight.airlineLogo} alt={booking.flight.airline} className="h-10 bg-white p-1 rounded-md" />
            </div>
            <div className="p-4 space-y-3">
                <div className="flex items-center gap-2 text-slate-600">
                    <Plane size={16} />
                    <span>{booking.flight.airline} - {booking.flight.flightNumber}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                    <Calendar size={16} />
                    <span>{new Date(booking.flight.departureTime).toDateString()}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                    <Users size={16} />
                    <span>{booking.passengers.length} Passenger(s)</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                    <Armchair size={16} />
                    <span>{booking.flightClass} Class</span>
                </div>
                {booking.paymentMethod && (
                    <div className="flex items-center gap-2 text-slate-600">
                        <CreditCard size={16} />
                        <span>Paid with {booking.paymentMethod}</span>
                    </div>
                )}
                 <div className="text-right mt-4">
                     <Link to={`/confirmation/${booking.id}`} className="font-semibold text-primary hover:underline">
                         View Details
                     </Link>
                 </div>
            </div>
        </div>
    );
}

const MyBookingsPage: React.FC = () => {
    const [bookings] = useLocalStorage<Booking[]>('bookings', []);

    return (
        <div className="bg-slate-100 min-h-screen animate-fade-in">
            <div className="bg-primary text-white py-8">
                <div className="container mx-auto px-4">
                    <h1 className="text-4xl font-bold">My Bookings</h1>
                    <p className="mt-2 text-primary-light">Manage your upcoming and past trips.</p>
                </div>
            </div>

            <div className="container mx-auto px-4 py-8">
                {bookings.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {bookings.sort((a,b) => new Date(b.bookingDate).getTime() - new Date(a.bookingDate).getTime()).map(booking => (
                            <BookingCard key={booking.id} booking={booking} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20 bg-white rounded-lg shadow-md">
                        <h2 className="text-2xl font-bold text-slate-800">No Bookings Yet</h2>
                        <p className="text-slate-500 mt-2">You have no upcoming or past flights booked with us.</p>
                        <Link to="/flights" className="mt-6 inline-block bg-secondary hover:opacity-90 text-white font-bold py-3 px-6 rounded-lg transition-colors">
                            Book a Flight Now
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyBookingsPage;