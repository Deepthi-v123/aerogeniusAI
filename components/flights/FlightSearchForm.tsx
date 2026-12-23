
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Calendar, Users, ArrowRightLeft, Plus, Minus } from 'lucide-react';
import { AIRPORTS } from '../../constants';
import { Airport } from '../../types';

type TripType = 'one-way' | 'round-trip' | 'multi-city';

interface MultiCitySegment {
  id: number;
  from: string;
  to: string;
  date: string;
}

const FlightSearchForm: React.FC = () => {
  const navigate = useNavigate();
  const [tripType, setTripType] = useState<TripType>('round-trip');
  const [from, setFrom] = useState<string>('BLR');
  const [to, setTo] = useState<string>('DEL');
  const [departureDate, setDepartureDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [returnDate, setReturnDate] = useState<string>('');
  const [passengers] = useState<number>(1);

  const [multiCitySegments, setMultiCitySegments] = useState<MultiCitySegment[]>([
    { id: 1, from: 'BLR', to: 'DEL', date: new Date().toISOString().split('T')[0] },
    { id: 2, from: 'DEL', to: 'BOM', date: '' },
  ]);

  const handleAddSegment = () => {
    setMultiCitySegments([...multiCitySegments, { id: Date.now(), from: '', to: '', date: '' }]);
  };
  
  const handleRemoveSegment = (id: number) => {
    setMultiCitySegments(multiCitySegments.filter(segment => segment.id !== id));
  };
  
  const handleSegmentChange = (id: number, field: keyof Omit<MultiCitySegment, 'id'>, value: string) => {
    setMultiCitySegments(
      multiCitySegments.map(segment => segment.id === id ? { ...segment, [field]: value } : segment)
    );
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, you'd pass search params
    navigate('/flights');
  };

  return (
    <div className="bg-white/90 backdrop-blur-sm p-6 md:p-8 rounded-xl shadow-2xl max-w-4xl mx-auto animate-slide-up">
      <div className="flex justify-center border-b border-slate-200 mb-6">
        <button onClick={() => setTripType('round-trip')} className={`px-4 py-2 text-sm font-semibold transition-colors duration-200 ${tripType === 'round-trip' ? 'border-b-2 border-primary text-primary' : 'text-slate-500'}`}>Round Trip</button>
        <button onClick={() => setTripType('one-way')} className={`px-4 py-2 text-sm font-semibold transition-colors duration-200 ${tripType === 'one-way' ? 'border-b-2 border-primary text-primary' : 'text-slate-500'}`}>One Way</button>
        <button onClick={() => setTripType('multi-city')} className={`px-4 py-2 text-sm font-semibold transition-colors duration-200 ${tripType === 'multi-city' ? 'border-b-2 border-primary text-primary' : 'text-slate-500'}`}>Multi-City</button>
      </div>

      <form onSubmit={handleSearch}>
        {tripType !== 'multi-city' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
            {/* From */}
            <div className="relative col-span-1 md:col-span-1 lg:col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1">From / To</label>
              <div className="flex items-center">
                 <div className="relative flex-1">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                    <select value={from} onChange={e => setFrom(e.target.value)} className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-l-md focus:ring-primary focus:border-primary appearance-none">
                      {AIRPORTS.map((airport: Airport) => <option key={airport.code} value={airport.code}>{airport.city} ({airport.code})</option>)}
                    </select>
                </div>
                <button type="button" className="p-3 border-t border-b border-slate-300 bg-slate-100 text-slate-600 hover:bg-slate-200">
                    <ArrowRightLeft size={20} />
                </button>
                <div className="relative flex-1">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                    <select value={to} onChange={e => setTo(e.target.value)} className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-r-md focus:ring-primary focus:border-primary appearance-none">
                      {AIRPORTS.map((airport: Airport) => <option key={airport.code} value={airport.code}>{airport.city} ({airport.code})</option>)}
                    </select>
                </div>
              </div>
            </div>
            {/* Dates */}
            <div className={`relative col-span-1 md:col-span-1 lg:col-span-2 grid ${tripType === 'round-trip' ? 'grid-cols-2' : 'grid-cols-1'} gap-0`}>
                <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Departure</label>
                    <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                        <input type="date" value={departureDate} onChange={e => setDepartureDate(e.target.value)} className={`w-full pl-10 pr-4 py-3 border border-slate-300 ${tripType === 'round-trip' ? 'rounded-l-md' : 'rounded-md'} focus:ring-primary focus:border-primary`} />
                    </div>
                </div>
                {tripType === 'round-trip' && (
                <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Return</label>
                     <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                        <input type="date" value={returnDate} onChange={e => setReturnDate(e.target.value)} className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-r-md focus:ring-primary focus:border-primary" />
                    </div>
                </div>
                )}
            </div>
            {/* Passengers */}
            <div className="relative col-span-1 md:col-span-2 lg:col-span-1">
              <label className="block text-xs font-medium text-slate-600 mb-1">Passengers</label>
              <div className="relative">
                 <Users className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input type="text" readOnly value={`${passengers} Adult(s)`} className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-md focus:ring-primary focus:border-primary" />
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {multiCitySegments.map((segment) => (
              <div key={segment.id} className="grid grid-cols-1 md:grid-cols-10 gap-4 items-end">
                <div className="relative col-span-1 md:col-span-3">
                  <label className="block text-xs font-medium text-slate-600 mb-1">From</label>
                   <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                  <select value={segment.from} onChange={e => handleSegmentChange(segment.id, 'from', e.target.value)} className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-md focus:ring-primary focus:border-primary appearance-none">
                     {AIRPORTS.map((airport: Airport) => <option key={airport.code} value={airport.code}>{airport.city} ({airport.code})</option>)}
                  </select>
                </div>
                <div className="relative col-span-1 md:col-span-3">
                  <label className="block text-xs font-medium text-slate-600 mb-1">To</label>
                   <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                  <select value={segment.to} onChange={e => handleSegmentChange(segment.id, 'to', e.target.value)} className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-md focus:ring-primary focus:border-primary appearance-none">
                     {AIRPORTS.map((airport: Airport) => <option key={airport.code} value={airport.code}>{airport.city} ({airport.code})</option>)}
                  </select>
                </div>
                <div className="relative col-span-1 md:col-span-3">
                   <label className="block text-xs font-medium text-slate-600 mb-1">Date</label>
                   <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                  <input type="date" value={segment.date} onChange={e => handleSegmentChange(segment.id, 'date', e.target.value)} className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-md focus:ring-primary focus:border-primary" />
                </div>
                <div className="col-span-1 flex justify-end">
                {multiCitySegments.length > 2 && <button type="button" onClick={() => handleRemoveSegment(segment.id)} className="p-3 text-red-500 hover:bg-red-100 rounded-full"><Minus size={20}/></button>}
                </div>
              </div>
            ))}
            <button type="button" onClick={handleAddSegment} className="flex items-center gap-2 text-sm text-primary font-semibold hover:underline"><Plus size={16}/> Add another flight</button>
          </div>
        )}

        <div className="mt-6">
          <button type="submit" className="w-full bg-secondary hover:opacity-90 text-white font-bold py-4 px-4 rounded-lg shadow-lg transition-all duration-300 transform hover:scale-105">
            Search Flights
          </button>
        </div>
      </form>
    </div>
  );
};

export default FlightSearchForm;
