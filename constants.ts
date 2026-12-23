import { Airport, Flight } from './types';

export const NAV_LINKS = [
  { name: 'Home', path: '/' },
  { name: 'Flights', path: '/flights' },
  { name: 'My Bookings', path: '/my-bookings' },
  { name: 'Insurance', path: '/insurance' },
  { name: 'About Us', path: '/about' },
];

export const AIRPORTS: Airport[] = [
  { code: 'BLR', name: 'Kempegowda International Airport', city: 'Bengaluru', country: 'India' },
  { code: 'DEL', name: 'Indira Gandhi International Airport', city: 'Delhi', country: 'India' },
  { code: 'BOM', name: 'Chhatrapati Shivaji Maharaj International Airport', city: 'Mumbai', country: 'India' },
  { code: 'MAA', name: 'Chennai International Airport', city: 'Chennai', country: 'India' },
  { code: 'CCU', name: 'Netaji Subhas Chandra Bose International Airport', city: 'Kolkata', country: 'India' },
  { code: 'HYD', name: 'Rajiv Gandhi International Airport', city: 'Hyderabad', country: 'India' },
  { code: 'DXB', name: 'Dubai International Airport', city: 'Dubai', country: 'UAE' },
  { code: 'SIN', name: 'Singapore Changi Airport', city: 'Singapore', country: 'Singapore' },
  { code: 'JFK', name: 'John F. Kennedy International Airport', city: 'New York', country: 'USA' },
  { code: 'LHR', name: 'Heathrow Airport', city: 'London', country: 'UK' },
  { code: 'HND', name: 'Tokyo Haneda Airport', city: 'Tokyo', country: 'Japan' },
  { code: 'SYD', name: 'Sydney Airport', city: 'Sydney', country: 'Australia' },
];

export const MOCK_FLIGHTS: Flight[] = [
    // Domestic India
    { id: '1', airline: 'IndiGo', airlineLogo: 'https://www.logo.wine/a/logo/IndiGo/IndiGo-Logo.wine.svg', flightNumber: '6E 2341', departure: AIRPORTS[0], arrival: AIRPORTS[1], departureTime: '2024-09-10T08:00:00', arrivalTime: '2024-09-10T10:45:00', duration: '2h 45m', price: 4500, priceBusiness: 11250, priceFirst: 22500, stops: 0 },
    { id: '2', airline: 'Air India', airlineLogo: 'https://upload.wikimedia.org/wikipedia/en/thumb/d/d5/Air_India_logo.svg/1200px-Air_India_logo.svg.png', flightNumber: 'AI 505', departure: AIRPORTS[0], arrival: AIRPORTS[1], departureTime: '2024-09-10T12:30:00', arrivalTime: '2024-09-10T15:15:00', duration: '2h 45m', price: 5200, priceBusiness: 13000, priceFirst: 26000, stops: 0 },
    { id: '3', airline: 'Vistara', airlineLogo: 'https://upload.wikimedia.org/wikipedia/en/thumb/0/05/Vistara_logo.svg/512px-Vistara_logo.svg.png', flightNumber: 'UK 810', departure: AIRPORTS[0], arrival: AIRPORTS[1], departureTime: '2024-09-10T18:00:00', arrivalTime: '2024-09-10T20:50:00', duration: '2h 50m', price: 5800, priceBusiness: 14500, priceFirst: 29000, stops: 0 },
    { id: '4', airline: 'SpiceJet', airlineLogo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/SpiceJet_logo.svg/2560px-SpiceJet_logo.svg.png', flightNumber: 'SG 804', departure: AIRPORTS[2], arrival: AIRPORTS[3], departureTime: '2024-09-11T06:00:00', arrivalTime: '2024-09-11T08:00:00', duration: '2h 00m', price: 3800, priceBusiness: 9500, priceFirst: 19000, stops: 0 },
    { id: '5', airline: 'AirAsia', airlineLogo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f5/AirAsia_New_Logo.svg/1200px-AirAsia_New_Logo.svg.png', flightNumber: 'I5 788', departure: AIRPORTS[2], arrival: AIRPORTS[3], departureTime: '2024-09-11T14:00:00', arrivalTime: '2024-09-11T17:30:00', duration: '3h 30m', price: 4100, priceBusiness: 10250, priceFirst: 20500, stops: 1 },
    
    // International Flights
    { id: '6', airline: 'Emirates', airlineLogo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Emirates_logo.svg/1200px-Emirates_logo.svg.png', flightNumber: 'EK 511', departure: AIRPORTS[1], arrival: AIRPORTS[6], departureTime: '2024-09-12T04:15:00', arrivalTime: '2024-09-12T06:30:00', duration: '4h 15m', price: 12500, priceBusiness: 31250, priceFirst: 62500, stops: 0 },
    { id: '7', airline: 'Singapore Airlines', airlineLogo: 'https://upload.wikimedia.org/wikipedia/en/thumb/6/6b/Singapore_Airlines_Logo_2.svg/2560px-Singapore_Airlines_Logo_2.svg.png', flightNumber: 'SQ 529', departure: AIRPORTS[5], arrival: AIRPORTS[7], departureTime: '2024-09-12T23:00:00', arrivalTime: '2024-09-13T06:10:00', duration: '4h 40m', price: 18200, priceBusiness: 45500, priceFirst: 91000, stops: 0 },
    { id: '8', airline: 'British Airways', airlineLogo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/British_Airways_logo.svg/1200px-British_Airways_logo.svg.png', flightNumber: 'BA 198', departure: AIRPORTS[2], arrival: AIRPORTS[9], departureTime: '2024-09-13T02:30:00', arrivalTime: '2024-09-13T07:35:00', duration: '9h 35m', price: 48500, priceBusiness: 121250, priceFirst: 242500, stops: 0 },
    { id: '9', airline: 'Virgin Atlantic', airlineLogo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Virgin_Atlantic_logo.svg/1200px-Virgin_Atlantic_logo.svg.png', flightNumber: 'VS 4', departure: AIRPORTS[8], arrival: AIRPORTS[9], departureTime: '2024-09-14T20:00:00', arrivalTime: '2024-09-15T08:00:00', duration: '7h 00m', price: 52300, priceBusiness: 130750, priceFirst: 261500, stops: 0 },
    { id: '10', airline: 'Japan Airlines', airlineLogo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/Japan_Airlines_logo_%282011-%29.svg/1200px-Japan_Airlines_logo_%282011-%29.svg.png', flightNumber: 'JL 34', departure: AIRPORTS[7], arrival: AIRPORTS[10], departureTime: '2024-09-15T22:00:00', arrivalTime: '2024-09-16T06:00:00', duration: '7h 00m', price: 39800, priceBusiness: 99500, priceFirst: 199000, stops: 0 },
    { id: '11', airline: 'Qantas', airlineLogo: 'https://upload.wikimedia.org/wikipedia/en/thumb/0/03/Qantas_Airways_logo_2016.svg/1200px-Qantas_Airways_logo_2016.svg.png', flightNumber: 'QF 1', departure: AIRPORTS[9], arrival: AIRPORTS[11], departureTime: '2024-09-16T21:05:00', arrivalTime: '2024-09-18T05:10:00', duration: '22h 5m', price: 89000, priceBusiness: 222500, priceFirst: 445000, stops: 1 },
];