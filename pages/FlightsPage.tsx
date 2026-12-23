import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MOCK_FLIGHTS } from '../constants';
import { Flight } from '../types';
import { IndianRupee } from 'lucide-react';

// Enhanced Flight type for this page
type FlightWithStatus = Flight & { isAvailable: boolean };

const FlightCard: React.FC<{ flight: FlightWithStatus; onBook: (id: string) => void }> = ({ flight, onBook }) => {
    return (
        <div className={`bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden flex flex-col md:flex-row items-center p-4 gap-4 ${!flight.isAvailable ? 'opacity-60 bg-slate-50' : ''}`}>
            <div className="flex items-center gap-4 w-full md:w-1/4">
                <img src={flight.airlineLogo} alt={`${flight.airline} logo`} className="h-10 w-10 object-contain" />
                <div>
                    <p className="font-semibold text-lg">{flight.airline}</p>
                    <p className="text-sm text-slate-500">{flight.flightNumber}</p>
                </div>
            </div>

            <div className="flex-1 grid grid-cols-3 items-center text-center w-full">
                <div className="text-center">
                    <p className="text-xl font-bold">{new Date(flight.departureTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    <p className="text-slate-600">{flight.departure.code}</p>
                </div>

                <div className="text-center px-4">
                    <p className="text-sm text-slate-500">{flight.duration}</p>
                    <div className="w-full bg-slate-200 rounded-full h-1 my-1">
                        <div className="bg-primary h-1 rounded-full" style={{ width: '100%' }}></div>
                    </div>
                    <p className="text-sm text-slate-500">{flight.stops === 0 ? 'Non-stop' : `${flight.stops} stop(s)`}</p>
                </div>

                <div className="text-center">
                    <p className="text-xl font-bold">{new Date(flight.arrivalTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    <p className="text-slate-600">{flight.arrival.code}</p>
                </div>
            </div>

            <div className="w-full md:w-1/4 flex flex-col items-center md:items-end justify-center pt-4 md:pt-0 border-t md:border-t-0 md:border-l border-slate-200 md:pl-4 mt-4 md:mt-0">
                <p className="text-2xl font-bold text-primary-dark flex items-center"><IndianRupee size={22} />{flight.price.toLocaleString('en-IN')}</p>
                <p className="text-sm text-slate-500">per adult</p>
                {flight.isAvailable ? (
                    <button
                        onClick={() => onBook(flight.id)}
                        className="mt-2 bg-secondary hover:opacity-90 text-white font-bold py-2 px-6 rounded-lg transition-colors duration-300 w-full md:w-auto"
                    >
                        Book Now
                    </button>
                ) : (
                    <button
                        disabled
                        className="mt-2 bg-slate-400 text-white font-bold py-2 px-6 rounded-lg cursor-not-allowed w-full md:w-auto"
                    >
                        Not Available
                    </button>
                )}
            </div>
        </div>
    );
};

const FlightsPage: React.FC = () => {
    const navigate = useNavigate();
    const [flights, setFlights] = useState<FlightWithStatus[]>([]);

    useEffect(() => {
        // Simulate fetching flights and add a random availability status
        const flightsWithStatus = MOCK_FLIGHTS.map(flight => ({
            ...flight,
            isAvailable: Math.random() > 0.3 // ~70% of flights will be available
        }));
        setFlights(flightsWithStatus);
    }, []);


    const handleBookFlight = (flightId: string) => {
        navigate(`/booking/${flightId}`);
    };

    return (
        <div className="bg-slate-100 min-h-screen animate-fade-in">
            <div className="bg-primary text-white py-8">
                <div className="container mx-auto px-4">
                    <h1 className="text-4xl font-bold">Available Flights</h1>
                    <p className="mt-2 text-primary-light">Choose your flight and start your journey.</p>
                </div>
            </div>

            <div className="container mx-auto px-4 py-8">
                <div className="space-y-4">
                    {flights.map(flight => (
                        <FlightCard key={flight.id} flight={flight} onBook={handleBookFlight} />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default FlightsPage;