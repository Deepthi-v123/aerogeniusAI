
import React from 'react';
import { Target, Lightbulb, Users } from 'lucide-react';

const AboutPage: React.FC = () => {
    return (
        <div className="animate-fade-in">
            <div className="bg-primary text-white py-16">
                <div className="container mx-auto px-4 text-center">
                    <h1 className="text-5xl font-bold">About AeroGenius AI</h1>
                    <p className="mt-4 text-xl max-w-3xl mx-auto text-primary-light">
                        Revolutionizing air travel with the power of artificial intelligence.
                    </p>
                </div>
            </div>
            
            <div className="container mx-auto px-4 py-16">
                <div className="max-w-4xl mx-auto text-lg text-slate-700 space-y-6 text-center">
                    <p>
                        Welcome to AeroGenius AI, where we are reshaping the future of airline booking. Founded by a team of passionate technologists and travel experts, our mission is to make travel planning not just easier, but smarter and more enjoyable for everyone.
                    </p>
                    <p>
                        We believe that booking a flight should be a seamless, personalized, and stress-free experience. By harnessing the latest advancements in AI, we've built a platform that understands your needs, anticipates your desires, and delivers a travel solution that's perfectly tailored to you.
                    </p>
                </div>

                <div className="grid md:grid-cols-3 gap-8 mt-16 text-center">
                    <div className="bg-white p-8 rounded-lg shadow-lg">
                        <Target size={48} className="mx-auto text-secondary mb-4" />
                        <h2 className="text-2xl font-bold mb-2">Our Mission</h2>
                        <p className="text-slate-600">To create the world's most intelligent and user-friendly travel platform, simplifying the complexities of air travel through innovative AI technology.</p>
                    </div>
                     <div className="bg-white p-8 rounded-lg shadow-lg">
                        <Lightbulb size={48} className="mx-auto text-secondary mb-4" />
                        <h2 className="text-2xl font-bold mb-2">Our Vision</h2>
                        <p className="text-slate-600">To be the essential travel companion for modern explorers, empowering them with smart tools and personalized insights for every journey.</p>
                    </div>
                     <div className="bg-white p-8 rounded-lg shadow-lg">
                        <Users size={48} className="mx-auto text-secondary mb-4" />
                        <h2 className="text-2xl font-bold mb-2">Our Team</h2>
                        <p className="text-slate-600">A diverse group of innovators, engineers, and travel enthusiasts dedicated to building the next generation of travel technology.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AboutPage;
