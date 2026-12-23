
import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Languages, Bot } from 'lucide-react';
import { generateText } from '../../services/geminiService';
import Spinner from '../common/Spinner';

interface Message {
  text: string;
  sender: 'user' | 'bot';
}

const Chatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [language, setLanguage] = useState('English');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const languagePrompts = {
    English: 'You are a friendly airline booking assistant. Answer questions clearly and concisely in English.',
    Hindi: 'आप एक मददगार एयरलाइन बुकिंग सहायक हैं। हिंदी में स्पष्ट और संक्षिप्त रूप से प्रश्नों का उत्तर दें।',
    Kannada: 'ನೀವು ಸ್ನೇಹಪರ ಏರ್‌ಲೈನ್ ಬುಕಿಂಗ್ ಸಹಾಯಕರು. ಕನ್ನಡದಲ್ಲಿ ಪ್ರಶ್ನೆಗಳಿಗೆ ಸ್ಪಷ್ಟವಾಗಿ ಮತ್ತು ಸಂಕ್ಷಿಪ್ತವಾಗಿ ಉತ್ತರಿಸಿ.',
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSend = async () => {
    if (input.trim() === '' || isLoading) return;

    const userMessage: Message = { text: input, sender: 'user' };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const botResponseText = await generateText(input, languagePrompts[language as keyof typeof languagePrompts]);
      const botMessage: Message = { text: botResponseText, sender: 'bot' };
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      const errorMessage: Message = { text: 'Sorry, I am having trouble connecting. Please try again.', sender: 'bot' };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 bg-primary text-white p-4 rounded-full shadow-lg hover:bg-primary-dark transition-transform duration-300 transform hover:scale-110 z-50"
        aria-label="Open Chat"
      >
        <MessageSquare size={28} />
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 w-80 h-[28rem] bg-white rounded-lg shadow-2xl flex flex-col z-50 animate-fade-in">
      <header className="bg-primary text-white p-4 flex justify-between items-center rounded-t-lg">
        <div className="flex items-center gap-2">
            <Bot size={20} />
            <h3 className="font-semibold">AI Assistant</h3>
        </div>
        <div className="flex items-center gap-2">
            <div className="relative group">
                 <Languages size={20} className="cursor-pointer" />
                 <div className="absolute bottom-full right-0 mb-2 w-28 bg-white text-slate-800 rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none group-hover:pointer-events-auto">
                    {Object.keys(languagePrompts).map(lang => (
                        <button key={lang} onClick={() => setLanguage(lang)} className={`block w-full text-left px-3 py-2 text-sm hover:bg-slate-100 ${language === lang ? 'font-bold text-primary' : ''}`}>{lang}</button>
                    ))}
                 </div>
            </div>
            <button onClick={() => setIsOpen(false)} aria-label="Close Chat">
                <X size={20} />
            </button>
        </div>
      </header>

      <div className="flex-1 p-4 overflow-y-auto bg-slate-50">
        <div className="space-y-4">
          {messages.map((msg, index) => (
            <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] p-3 rounded-lg ${msg.sender === 'user' ? 'bg-primary-light text-white' : 'bg-slate-200 text-slate-800'}`}>
                <p className="text-sm" style={{ whiteSpace: 'pre-wrap' }}>{msg.text}</p>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
               <div className="max-w-[80%] p-3 rounded-lg bg-slate-200">
                    <Spinner size="sm" />
                </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <div className="p-3 border-t border-slate-200">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask me anything..."
            className="flex-1 px-3 py-2 border border-slate-300 rounded-full focus:ring-2 focus:ring-primary focus:outline-none"
            disabled={isLoading}
          />
          <button onClick={handleSend} disabled={isLoading} className="bg-primary text-white p-2 rounded-full hover:bg-primary-dark disabled:bg-slate-400 transition-colors">
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;
