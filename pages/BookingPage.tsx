import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MOCK_FLIGHTS } from '../constants';
import { Flight, Passenger, Booking } from '../types';
import { User, CreditCard, Armchair, Plane, Crown, Briefcase, WalletCards } from 'lucide-react';
import useLocalStorage from '../hooks/useLocalStorage';

const SeatMap = ({ selectedSeats, onSelect, bookedSeats }: { selectedSeats: string[], onSelect: (seat: string) => void, bookedSeats: string[] }) => {
    const rows = ['A', 'B', 'C', 'D', 'E', 'F'];
    const cols = Array.from({ length: 20 }, (_, i) => i + 1);

    return (
        <div className="p-4 bg-slate-100 rounded-lg">
            <div className="w-full bg-slate-300 text-center py-2 rounded-t-lg font-semibold">Aircraft Cabin</div>
            <div className="flex justify-center mt-4">
                <div className="grid grid-cols-7 gap-1 md:gap-2">
                    {cols.map(col => rows.map((row, rowIndex) => {
                        const seatId = `${col}${row}`;
                        const isSelected = selectedSeats.includes(seatId);
                        const isBooked = bookedSeats.includes(seatId);
                        return (
                            <React.Fragment key={seatId}>
                                {rowIndex === 3 && <div className="col-span-1"></div>}
                                <button
                                    onClick={() => onSelect(seatId)}
                                    disabled={isBooked}
                                    className={`w-8 h-8 md:w-10 md:h-10 text-xs rounded-md flex items-center justify-center transition-colors duration-200
                                        ${isBooked ? 'bg-slate-400 cursor-not-allowed text-white' : isSelected ? 'bg-secondary text-white' : 'bg-green-200 hover:bg-green-300'}
                                    `}
                                >
                                    {seatId}
                                </button>
                            </React.Fragment>
                        )
                    }))}
                </div>
            </div>
        </div>
    )
}


const BookingPage: React.FC = () => {
    const { flightId } = useParams<{ flightId: string }>();
    const navigate = useNavigate();
    const flight: Flight | undefined = MOCK_FLIGHTS.find(f => f.id === flightId);
    
    const [, setBookings] = useLocalStorage<Booking[]>('bookings', []);
    const [step, setStep] = useState(1);
    const [passengers, setPassengers] = useState<Omit<Passenger, 'id'>[]>([{ firstName: '', lastName: '', dateOfBirth: '', gender: 'Male', passportNumber: '', email: '' }]);
    const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
    const [flightClass, setFlightClass] = useState<'Economy' | 'Business' | 'First'>('Economy');
    const [paymentMethod, setPaymentMethod] = useState<'Credit Card' | 'PayPal' | 'Google Pay' | 'UPI' | null>(null);

    const bookedSeats = useMemo(() => {
        return ['1A', '1B', '5C', '12F', '18D'];
    }, []);

    const totalPrice = useMemo(() => {
        if (!flight) return 0;
        let pricePerPassenger = flight.price;
        if (flightClass === 'Business') pricePerPassenger = flight.priceBusiness;
        if (flightClass === 'First') pricePerPassenger = flight.priceFirst;
        return pricePerPassenger * passengers.length;
    }, [flight, flightClass, passengers.length]);


    if (!flight) {
        return <div className="text-center py-20">Flight not found.</div>;
    }

    const handleAddPassenger = () => {
        if(passengers.length < 9) {
            setPassengers([...passengers, { firstName: '', lastName: '', dateOfBirth: '', gender: 'Male', passportNumber: '', email: '' }]);
        }
    };

    const handlePassengerChange = (index: number, field: keyof Omit<Passenger, 'id'>, value: string) => {
        const updatedPassengers = [...passengers];
        updatedPassengers[index] = { ...updatedPassengers[index], [field]: value };
        setPassengers(updatedPassengers);
    };

    const handleSeatSelect = (seat: string) => {
        if (selectedSeats.includes(seat)) {
            setSelectedSeats(selectedSeats.filter(s => s !== seat));
        } else if (selectedSeats.length < passengers.length) {
            setSelectedSeats([...selectedSeats, seat]);
        }
    };
    
    const handleConfirmBooking = () => {
        if (!paymentMethod) return;
        const newBooking: Booking = {
            id: crypto.randomUUID(),
            flight,
            passengers: passengers.map(p => ({ ...p, id: crypto.randomUUID() })),
            seats: selectedSeats,
            flightClass,
            totalPrice,
            bookingDate: new Date().toISOString(),
            contactEmail: passengers[0].email || 'test@example.com',
            contactPhone: '1234567890',
            paymentMethod,
        };
        setBookings(prev => [...prev, newBooking]);
        navigate(`/confirmation/${newBooking.id}`);
    };

    const ProgressBar = () => (
        <div className="flex items-center justify-center mb-8">
            <div className={`flex items-center ${step >= 1 ? 'text-primary' : 'text-slate-400'}`}>
                <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center ${step >= 1 ? 'border-primary bg-primary text-white' : 'border-slate-400'}`}>
                    <User size={16}/>
                </div>
                <span className="ml-2 font-semibold">Passengers</span>
            </div>
            <div className={`flex-1 h-1 mx-4 ${step > 1 ? 'bg-primary' : 'bg-slate-300'}`}></div>
            <div className={`flex items-center ${step >= 2 ? 'text-primary' : 'text-slate-400'}`}>
                <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center ${step >= 2 ? 'border-primary bg-primary text-white' : 'border-slate-400'}`}>
                    <Armchair size={16}/>
                </div>
                <span className="ml-2 font-semibold">Seats</span>
            </div>
            <div className={`flex-1 h-1 mx-4 ${step > 2 ? 'bg-primary' : 'bg-slate-300'}`}></div>
            <div className={`flex items-center ${step >= 3 ? 'text-primary' : 'text-slate-400'}`}>
                <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center ${step >= 3 ? 'border-primary bg-primary text-white' : 'border-slate-400'}`}>
                    <CreditCard size={16}/>
                </div>
                <span className="ml-2 font-semibold">Payment</span>
            </div>
        </div>
    );
    
    const renderStep = () => {
        switch (step) {
            case 1: // Passenger Details
                return (
                    <div>
                        <h2 className="text-2xl font-bold mb-4">Passenger & Class Details</h2>
                        <div className="mb-6">
                            <h3 className="font-semibold text-lg mb-3">Select Travel Class</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <button onClick={() => setFlightClass('Economy')} className={`p-4 border-2 rounded-lg text-left ${flightClass === 'Economy' ? 'border-primary bg-primary/10' : 'hover:border-primary/50'}`}>
                                    <Briefcase className="mb-2" />
                                    <p className="font-bold">Economy</p>
                                    <p className="text-sm">₹{flight.price.toLocaleString('en-IN')}</p>
                                </button>
                                <button onClick={() => setFlightClass('Business')} className={`p-4 border-2 rounded-lg text-left ${flightClass === 'Business' ? 'border-primary bg-primary/10' : 'hover:border-primary/50'}`}>
                                    <Crown className="mb-2 text-yellow-500" />
                                    <p className="font-bold">Business</p>
                                    <p className="text-sm">₹{flight.priceBusiness.toLocaleString('en-IN')}</p>
                                </button>
                                <button onClick={() => setFlightClass('First')} className={`p-4 border-2 rounded-lg text-left ${flightClass === 'First' ? 'border-primary bg-primary/10' : 'hover:border-primary/50'}`}>
                                    <Plane className="mb-2 text-blue-500"/>
                                    <p className="font-bold">First</p>
                                    <p className="text-sm">₹{flight.priceFirst.toLocaleString('en-IN')}</p>
                                </button>
                            </div>
                        </div>
                        {passengers.map((p, index) => (
                            <div key={index} className="grid grid-cols-1 md:grid-cols-2 gap-4 border p-4 rounded-lg mb-4">
                               <h3 className="md:col-span-2 font-semibold text-lg">Passenger {index + 1}</h3>
                               <input type="text" placeholder="First Name" value={p.firstName} onChange={e => handlePassengerChange(index, 'firstName', e.target.value)} className="w-full p-2 border rounded" />
                               <input type="text" placeholder="Last Name" value={p.lastName} onChange={e => handlePassengerChange(index, 'lastName', e.target.value)} className="w-full p-2 border rounded" />
                               <input type="text" placeholder="Passport Number" value={p.passportNumber} onChange={e => handlePassengerChange(index, 'passportNumber', e.target.value)} className="w-full p-2 border rounded" />
                               <input type="email" placeholder="Email Address" value={p.email} onChange={e => handlePassengerChange(index, 'email', e.target.value)} className="w-full p-2 border rounded" />
                            </div>
                        ))}
                        <button onClick={handleAddPassenger} className="text-primary font-semibold">+ Add Passenger</button>
                    </div>
                );
            case 2: // Seat Selection
                return (
                    <div>
                        <h2 className="text-2xl font-bold mb-4">Select Your Seats</h2>
                        <p className="text-slate-600 mb-4">Please select {passengers.length} seat(s). Selected: {selectedSeats.length}</p>
                        <SeatMap selectedSeats={selectedSeats} onSelect={handleSeatSelect} bookedSeats={bookedSeats} />
                    </div>
                );
            case 3: // Payment
                return (
                     <div>
                        <h2 className="text-2xl font-bold mb-4">Payment</h2>
                        <div className="space-y-4">
                            <h3 className="font-semibold text-lg mb-3">Select Payment Method</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <button onClick={() => setPaymentMethod('Credit Card')} className={`flex items-center gap-3 p-4 border-2 rounded-lg ${paymentMethod === 'Credit Card' ? 'border-primary bg-primary/10' : 'hover:border-primary/50'}`}>
                                    <CreditCard /> <span>Credit/Debit Card</span>
                                </button>
                                <button onClick={() => setPaymentMethod('PayPal')} className={`flex items-center gap-3 p-4 border-2 rounded-lg ${paymentMethod === 'PayPal' ? 'border-primary bg-primary/10' : 'hover:border-primary/50'}`}>
                                    <WalletCards /> <span>PayPal</span>
                                </button>
                                <button onClick={() => setPaymentMethod('Google Pay')} className={`flex items-center gap-3 p-4 border-2 rounded-lg ${paymentMethod === 'Google Pay' ? 'border-primary bg-primary/10' : 'hover:border-primary/50'}`}>
                                    <WalletCards /> <span>Google Pay</span>
                                </button>
                                <button onClick={() => setPaymentMethod('UPI')} className={`flex items-center gap-3 p-4 border-2 rounded-lg ${paymentMethod === 'UPI' ? 'border-primary bg-primary/10' : 'hover:border-primary/50'}`}>
                                    <WalletCards /> <span>UPI</span>
                                </button>
                            </div>

                            {paymentMethod && (
                                <div className="mt-6 p-6 bg-slate-50 rounded-lg animate-fade-in">
                                    <h4 className="font-semibold mb-4">Enter {paymentMethod} Details</h4>
                                    {paymentMethod === 'Credit Card' && (
                                        <div className="space-y-3">
                                            <input type="text" placeholder="Card Number" className="w-full p-2 border rounded" defaultValue="**** **** **** 1234"/>
                                            <div className="grid grid-cols-2 gap-3">
                                                <input type="text" placeholder="MM/YY" className="w-full p-2 border rounded" defaultValue="12/28" />
                                                <input type="text" placeholder="CVC" className="w-full p-2 border rounded" defaultValue="***" />
                                            </div>
                                        </div>
                                    )}
                                    {paymentMethod === 'PayPal' && <button className="w-full bg-[#003087] text-white font-bold py-3 px-4 rounded-lg">Login with PayPal</button>}
                                    {paymentMethod === 'Google Pay' && <button className="w-full bg-black text-white font-bold py-3 px-4 rounded-lg">Pay with Google Pay</button>}
                                    {paymentMethod === 'UPI' && <input type="text" placeholder="Enter UPI ID" className="w-full p-2 border rounded" defaultValue="example@okhdfcbank" />}
                                    <p className="text-xs text-slate-500 mt-2">This is a simulation. No real payment will be processed.</p>
                                </div>
                            )}

                           <div className="mt-8 border-t pt-6">
                             <p className="text-3xl font-bold text-right my-4">Total: ₹{totalPrice.toLocaleString('en-IN')}</p>
                             <button onClick={handleConfirmBooking} disabled={!paymentMethod} className="w-full bg-green-500 text-white font-bold py-3 px-4 rounded-lg disabled:bg-slate-400 disabled:cursor-not-allowed">
                                Complete Booking
                            </button>
                           </div>
                        </div>
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className="container mx-auto px-4 py-8 animate-fade-in">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-lg">
                    <ProgressBar />
                    {renderStep()}
                    <div className="flex justify-between mt-8">
                        {step > 1 && <button onClick={() => setStep(step - 1)} className="bg-slate-300 text-slate-800 font-bold py-2 px-6 rounded-lg">Back</button>}
                        {step < 3 && <button onClick={() => setStep(step + 1)} className="bg-primary text-white font-bold py-2 px-6 rounded-lg ml-auto">Next</button>}
                    </div>
                </div>
                <div className="lg:col-span-1">
                     <div className="bg-white p-6 rounded-lg shadow-lg sticky top-24">
                        <h3 className="text-xl font-bold border-b pb-2 mb-4">Booking Summary</h3>
                        <div className="flex items-center gap-4 mb-4">
                            <img src={flight.airlineLogo} alt={flight.airline} className="h-10"/>
                            <div>
                                <p className="font-semibold">{flight.airline}</p>
                                <p className="text-sm text-slate-500">{flight.flightNumber}</p>
                            </div>
                        </div>
                        <div className="flex justify-between items-center text-lg">
                            <div>
                                <p className="font-bold">{flight.departure.code}</p>
                                <p className="text-sm">{new Date(flight.departureTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                            </div>
                            <div className="flex-1 text-center text-primary"><Plane size={24} className="mx-auto"/></div>
                            <div>
                                <p className="font-bold">{flight.arrival.code}</p>
                                <p className="text-sm">{new Date(flight.arrivalTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                            </div>
                        </div>
                         <div className="mt-6 border-t pt-4 space-y-2">
                             <div className="flex justify-between">
                                 <span>Passengers</span>
                                 <span>{passengers.length}</span>
                             </div>
                             <div className="flex justify-between">
                                 <span>Class</span>
                                 <span>{flightClass}</span>
                             </div>
                              <div className="flex justify-between">
                                 <span>Seats</span>
                                 <span>{selectedSeats.join(', ') || 'Not selected'}</span>
                             </div>
                             <div className="flex justify-between font-bold text-xl">
                                 <span>Total</span>
                                 <span>₹{totalPrice.toLocaleString('en-IN')}</span>
                             </div>
                         </div>
                     </div>
                </div>
            </div>
        </div>
    );
};

export default BookingPage;