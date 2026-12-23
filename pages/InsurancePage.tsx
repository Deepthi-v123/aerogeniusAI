
import React from 'react';
import { ShieldCheck, HeartPulse, Briefcase, Globe } from 'lucide-react';

const InsurancePage: React.FC = () => {
    return (
        <div className="animate-fade-in">
            <div className="relative bg-primary/10 py-16">
                <div className="container mx-auto px-4 text-center">
                    <ShieldCheck className="mx-auto text-primary" size={64} />
                    <h1 className="text-5xl font-bold text-primary-dark mt-4">Travel with Peace of Mind</h1>
                    <p className="mt-4 text-xl max-w-3xl mx-auto text-slate-600">
                        Secure your journey with our comprehensive travel insurance plans. Don't let unexpected events ruin your trip.
                    </p>
                </div>
            </div>
            
            <div className="container mx-auto px-4 py-16">
                <h2 className="text-3xl font-bold text-center mb-12">Our Coverage Plans</h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                    <div className="bg-white p-6 rounded-lg shadow-lg text-center border-t-4 border-secondary">
                        <HeartPulse size={48} className="mx-auto text-secondary mb-4" />
                        <h3 className="text-xl font-bold mb-2">Medical Emergencies</h3>
                        <p className="text-slate-600">Coverage for unexpected medical expenses, including hospitalization and emergency medical evacuation.</p>
                    </div>
                    <div className="bg-white p-6 rounded-lg shadow-lg text-center border-t-4 border-secondary">
                        <Briefcase size={48} className="mx-auto text-secondary mb-4" />
                        <h3 className="text-xl font-bold mb-2">Trip Cancellation</h3>
                        <p className="text-slate-600">Get reimbursed for your non-refundable trip costs if you have to cancel for a covered reason.</p>
                    </div>
                     <div className="bg-white p-6 rounded-lg shadow-lg text-center border-t-4 border-secondary">
                        <Globe size={48} className="mx-auto text-secondary mb-4" />
                        <h3 className="text-xl font-bold mb-2">Lost Baggage</h3>
                        <p className="text-slate-600">Protection against loss, theft, or damage to your baggage and personal belongings during your trip.</p>
                    </div>
                    <div className="bg-white p-6 rounded-lg shadow-lg text-center border-t-4 border-secondary">
                        <ShieldCheck size={48} className="mx-auto text-secondary mb-4" />
                        <h3 className="text-xl font-bold mb-2">24/7 Assistance</h3>
                        <p className="text-slate-600">Access to our round-the-clock emergency assistance team, wherever you are in the world.</p>
                    </div>
                </div>

                <div className="mt-20 max-w-3xl mx-auto bg-slate-50 p-8 rounded-lg shadow-inner">
                    <h2 className="text-3xl font-bold text-center mb-4">Get an Instant Quote</h2>
                    <p className="text-center text-slate-600 mb-6">Enter your trip details to find the best insurance plan for your journey.</p>
                    <form className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input type="text" placeholder="Destination" className="w-full p-3 border rounded-md" />
                        <input type="date" placeholder="Start Date" className="w-full p-3 border rounded-md" />
                        <input type="date" placeholder="End Date" className="w-full p-3 border rounded-md" />
                        <input type="number" placeholder="Number of Travelers" className="w-full p-3 border rounded-md" />
                        <div className="md:col-span-2 text-center mt-4">
                            <button type="submit" className="bg-primary text-white font-bold py-3 px-8 rounded-lg hover:bg-primary-dark transition-colors">
                                Get Quote
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default InsurancePage;
