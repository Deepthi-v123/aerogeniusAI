import React, { useMemo } from 'react';
import FlightSearchForm from '../components/flights/FlightSearchForm';

const DESTINATION_BACKGROUNDS = [
  '/images/maldives.jpg',
  '/images/swiss-alps.jpg',
  '/images/japan-sakura.jpg',
  '/images/nyc-dusk.jpg',
  '/images/santorini.jpg',
];

const HomePage: React.FC = () => {
  const bgImage = useMemo(() => {
    const index = Math.floor(Math.random() * DESTINATION_BACKGROUNDS.length);
    return DESTINATION_BACKGROUNDS[index];
  }, []);

  const backgroundStyle = {
    backgroundImage: `url(${bgImage})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
  };

  return (
    <div className="animate-fade-in">
      <section className="relative h-[60vh] md:h-[70vh] flex items-center justify-center text-white transition-all duration-1000" style={backgroundStyle}>
        <div className="absolute inset-0 bg-black/40"></div>
        <div className="relative container mx-auto px-4 text-center z-10">
          <h1 className="text-4xl md:text-6xl font-bold mb-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
            Fly with AI, Seamlessly
          </h1>
          <p className="text-lg md:text-xl mb-8 max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '0.4s' }}>
            Your intelligent travel partner for the best flight deals and booking experience.
          </p>
        </div>
      </section>

      <div className="container mx-auto px-4 -mt-24 md:-mt-32 relative z-20">
        <FlightSearchForm />
      </div>

      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-4">Why Choose AeroGenius?</h2>
            <p className="text-slate-600 max-w-3xl mx-auto">We leverage the power of AI to provide you with an unparalleled booking experience, from personalized recommendations to real-time support.</p>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
