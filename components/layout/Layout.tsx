
import React, { ReactNode } from 'react';
import Header from './Header';
import Footer from './Footer';
import Chatbot from '../ai/Chatbot';
import VoiceAssistant from '../ai/VoiceAssistant';

interface LayoutProps {
  children: ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow">{children}</main>
      <Footer />
      <Chatbot />
      <VoiceAssistant />
    </div>
  );
};

export default Layout;
