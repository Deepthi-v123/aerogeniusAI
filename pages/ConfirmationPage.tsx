import React, { useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import useLocalStorage from '../hooks/useLocalStorage';
import { Booking } from '../types';
import { CheckCircle, Download, Plane } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const Ticket = React.forwardRef<HTMLDivElement, { booking: Booking }>(({ booking }, ref) => {
    const { flight, passengers, seats, flightClass } = booking;
    
    return (
        <div ref={ref} className="bg-white p-6 rounded-lg shadow-none">
            <div className="border-b-2 border-dashed border-slate-300 pb-4 mb-4 flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-primary">Boarding Pass</h2>
                    <p className="text-slate-500">Booking ID: {booking.id.slice(0, 8).toUpperCase()}</p>
                    {booking.paymentMethod && <p className="text-slate-500 text-sm">Paid with: {booking.paymentMethod}</p>}
                </div>
                <img src={flight.airlineLogo} alt={flight.airline} className="h-12" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                    <p className="text-sm text-slate-500">Passenger(s)</p>
                    <p className="font-semibold text-lg">{passengers.map(p => `${p.firstName} ${p.lastName}`).join(', ')}</p>

                    <div className="flex mt-4 items-center">
                        <div className="text-left">
                            <p className="text-sm text-slate-500">From</p>
                            <p className="font-bold text-3xl">{flight.departure.code}</p>
                            <p>{flight.departure.city}</p>
                        </div>
                        <div className="flex-1 text-center px-4">
                            <Plane className="mx-auto text-slate-400" />
                        </div>
                        <div className="text-right">
                            <p className="text-sm text-slate-500">To</p>
                            <p className="font-bold text-3xl">{flight.arrival.code}</p>
                            <p>{flight.arrival.city}</p>
                        </div>
                    </div>
                </div>
                <div className="md:col-span-1 border-t md:border-t-0 md:border-l border-dashed border-slate-300 pt-4 md:pt-0 md:pl-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <p className="text-sm text-slate-500">Flight</p>
                            <p className="font-semibold">{flight.flightNumber}</p>
                        </div>
                        <div>
                            <p className="text-sm text-slate-500">Class</p>
                            <p className="font-semibold">{flightClass}</p>
                        </div>
                        <div>
                            <p className="text-sm text-slate-500">Date</p>
                            <p className="font-semibold">{new Date(flight.departureTime).toLocaleDateString()}</p>
                        </div>
                        <div>
                            <p className="text-sm text-slate-500">Departs</p>
                            <p className="font-semibold">{new Date(flight.departureTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                        </div>
                         <div>
                            <p className="text-sm text-slate-500">Arrives</p>
                            <p className="font-semibold">{new Date(flight.arrivalTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                        </div>
                        <div>
                            <p className="text-sm text-slate-500">Seat(s)</p>
                            <p className="font-semibold">{seats.join(', ')}</p>
                        </div>
                    </div>
                </div>
            </div>
             <div className="mt-6 border-t-2 border-dashed border-slate-300 pt-4 text-center">
                <p className="text-sm">Please be at the gate 30 minutes before departure. Have a safe flight!</p>
            </div>
        </div>
    );
});


const ConfirmationPage: React.FC = () => {
    const { bookingId } = useParams<{ bookingId: string }>();
    const [bookings] = useLocalStorage<Booking[]>('bookings', []);
    const booking = bookings.find(b => b.id === bookingId);
    const ticketRef = useRef<HTMLDivElement>(null);

    const handleDownloadPdf = () => {
        const input = ticketRef.current;
        if (input) {
            html2canvas(input, { scale: 2 }).then((canvas) => {
                const imgData = canvas.toDataURL('image/png');
                const pdf = new jsPDF({
                    orientation: 'landscape',
                    unit: 'px',
                    format: [canvas.width, canvas.height]
                });
                pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
                pdf.save(`AeroGenius-Ticket-${bookingId?.slice(0, 8)}.pdf`);
            });
        }
    };

    if (!booking) {
        return (
            <div className="text-center py-20">
                <h1 className="text-2xl font-bold">Booking not found.</h1>
                <Link to="/" className="text-primary hover:underline mt-4 inline-block">Go to Home</Link>
            </div>
        );
    }

    return (
        <div className="bg-slate-100 min-h-screen py-12 px-4 animate-fade-in">
            <div className="max-w-4xl mx-auto">
                <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded-lg mb-8 flex items-center gap-4">
                    <CheckCircle size={32} />
                    <div>
                        <h1 className="text-2xl font-bold">Booking Confirmed!</h1>
                        <p>Your flight is booked. A confirmation email has been sent to you.</p>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow-xl p-6 mb-8">
                     <Ticket ref={ticketRef} booking={booking} />
                </div>
               
                <div className="text-center">
                    <button
                        onClick={handleDownloadPdf}
                        className="bg-secondary hover:opacity-90 text-white font-bold py-3 px-6 rounded-lg inline-flex items-center gap-2 transition-transform transform hover:scale-105"
                    >
                        <Download size={20} />
                        Download Ticket (PDF)
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmationPage;