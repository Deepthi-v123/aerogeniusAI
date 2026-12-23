export interface Airport {
  code: string;
  name: string;
  city: string;
  country: string;
}

export interface Flight {
  id: string;
  airline: string;
  airlineLogo: string;
  flightNumber: string;
  departure: Airport;
  arrival: Airport;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  price: number; // Economy price
  priceBusiness: number;
  priceFirst: number;
  stops: number;
}

export interface Passenger {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: 'Male' | 'Female' | 'Other';
  passportNumber: string;
  email: string;
}

export interface Booking {
  id:string;
  flight: Flight;
  passengers: Passenger[];
  seats: string[];
  flightClass: 'Economy' | 'Business' | 'First';
  totalPrice: number;
  bookingDate: string;
  contactEmail: string;
  contactPhone: string;
  paymentMethod?: 'Credit Card' | 'PayPal' | 'Google Pay' | 'UPI';
}

export interface User {
  id: string;
  name: string;
  email: string;
}