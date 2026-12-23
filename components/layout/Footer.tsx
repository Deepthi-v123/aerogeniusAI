
import React from 'react';
import { Plane, Facebook, Twitter, Instagram } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-800 text-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-1">
            <div className="flex items-center gap-2 text-white font-bold text-2xl mb-4">
              <Plane size={32} />
              <span>AeroGenius AI</span>
            </div>
            <p className="text-slate-400">Your AI-powered travel companion for seamless booking experiences.</p>
          </div>
          <div>
            <h3 className="font-semibold text-lg mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li><a href="#/about" className="text-slate-300 hover:text-white transition-colors">About Us</a></li>
              <li><a href="#/flights" className="text-slate-300 hover:text-white transition-colors">Flights</a></li>
              <li><a href="#/my-bookings" className="text-slate-300 hover:text-white transition-colors">My Bookings</a></li>
              <li><a href="#" className="text-slate-300 hover:text-white transition-colors">Contact Us</a></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-lg mb-4">Legal</h3>
            <ul className="space-y-2">
              <li><a href="#" className="text-slate-300 hover:text-white transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="text-slate-300 hover:text-white transition-colors">Terms of Service</a></li>
              <li><a href="#" className="text-slate-300 hover:text-white transition-colors">Cookie Policy</a></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-lg mb-4">Connect With Us</h3>
            <div className="flex space-x-4">
              <a href="#" className="text-slate-300 hover:text-white transition-colors"><Facebook size={24} /></a>
              <a href="#" className="text-slate-300 hover:text-white transition-colors"><Twitter size={24} /></a>
              <a href="#" className="text-slate-300 hover:text-white transition-colors"><Instagram size={24} /></a>
            </div>
          </div>
        </div>
        <div className="mt-8 border-t border-slate-700 pt-8 text-center text-slate-400">
          <p>&copy; {new Date().getFullYear()} AeroGenius AI. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
