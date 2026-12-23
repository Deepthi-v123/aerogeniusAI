import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic, MicOff, Bot, X } from 'lucide-react';
import useLocalStorage from '../../hooks/useLocalStorage';
import { Booking, Passenger, Flight } from '../../types';
import { AIRPORTS, MOCK_FLIGHTS } from '../../constants';

// --- Audio Utility Functions ---
function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

function encode(bytes: Uint8Array): string {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

interface PcmAudioPayload {
  data: string;
  mimeType: string;
}

function createPcmPayload(data: Float32Array): PcmAudioPayload {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    const sample = Math.max(-1, Math.min(1, data[i]));
    int16[i] = sample < 0 ? sample * 32768 : sample * 32767;
  }
  return {
    data: encode(new Uint8Array(int16.buffer)),
    mimeType: 'audio/pcm;rate=16000',
  };
}
// --- End Audio Utility Functions ---

interface BookingProgress {
  from?: string;
  to?: string;
  date?: string;
  flightId?: string;
  passengerCount?: number;
  passengers: Partial<Omit<Passenger, 'id' | 'dateOfBirth' | 'gender'>>[];
  flightClass?: 'Economy' | 'Business' | 'First';
  paymentMethod?: 'Credit Card' | 'PayPal' | 'Google Pay' | 'UPI';
}

interface LiveFunctionCall {
  id?: string;
  name?: string;
  args?: Record<string, unknown>;
}

interface LiveServerPayload {
  type: 'ready' | 'audio' | 'inputTranscription' | 'turnComplete' | 'interrupted' | 'toolCall' | 'error';
  data?: string;
  text?: string;
  error?: string;
  functionCalls?: LiveFunctionCall[];
}


const VoiceAssistant: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [status, setStatus] = useState('Idle. Click the mic to start.');
    const [transcription, setTranscription] = useState('');
    
    const navigate = useNavigate();
    const [, setBookings] = useLocalStorage<Booking[]>('bookings', []);
    
    const generatedFlightsRef = useRef<Flight[]>([]);
    const bookingProgressRef = useRef<BookingProgress>({ passengers: [] });
    const wsRef = useRef<WebSocket | null>(null);
    const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
    const nextStartTimeRef = useRef<number>(0);
    const inputAudioContextRef = useRef<AudioContext | null>(null);
    const outputAudioContextRef = useRef<AudioContext | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
    const mediaStreamSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
    
    const parseDate = (dateStr: string): Date | null => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (!dateStr) return null;
        const lowerDateStr = dateStr.toLowerCase();

        if (lowerDateStr === 'today') return today;
        
        if (lowerDateStr === 'tomorrow') {
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);
            return tomorrow;
        }
        
        const date = new Date(dateStr);
        if (!isNaN(date.getTime()) && dateStr.includes('-')) { // Basic check for YYYY-MM-DD
            date.setTime(date.getTime() + date.getTimezoneOffset() * 60 * 1000); // Adjust for timezone
            date.setHours(0,0,0,0);
            return date;
        }
        
        return null;
    }

    const generalInfoHandler = (args: { query: string }): string => {
        const query = args.query.toLowerCase();

        if (query.includes('luggage') || query.includes('baggage')) {
            return "For Economy class, you can check in one bag up to 23 kilograms. For Business and First class, you can check in two bags up to 32 kilograms each. All passengers can bring one carry-on bag and one personal item.";
        }
        if (query.includes('cancel')) {
            return "You can cancel your flight up to 24 hours before departure for a full refund. Cancellations made within 24 hours of departure may be subject to a fee. You can cancel your booking through the 'My Bookings' section of our website.";
        }
        if (query.includes('check-in') || query.includes('check in')) {
            return "Online check-in opens 48 hours before your flight's departure and closes 90 minutes before. You can check in through our website or mobile app. Airport check-in counters typically close 60 minutes before departure for international flights.";
        }
        if (query.includes('pet') || query.includes('animal')) {
             return "Small pets are allowed in the cabin on most domestic flights, provided they are in an approved carrier that fits under the seat in front of you. Larger animals must be transported as cargo. Please contact customer service for specific rules and fees.";
        }

        return "I can help with flight bookings and provide information on topics like luggage, cancellations, and check-in. How can I assist you further?";
    };

    const viewBookingsHandler = (): string => {
        navigate('/my-bookings');
        return "Sure, I'm taking you to your bookings now.";
    };

    const bookFlightHandler = (args: Partial<BookingProgress & { confirmation?: boolean }>) => {
        bookingProgressRef.current = { 
            ...bookingProgressRef.current, 
            ...args,
            passengers: args.passengers ? args.passengers : bookingProgressRef.current.passengers
        };
        const progress = bookingProgressRef.current;
        const allFlights = [...MOCK_FLIGHTS, ...generatedFlightsRef.current];
        console.log("Current booking progress:", progress);

        // State machine logic
        if (!progress.from || !progress.to) return "To start, please tell me where you'd like to fly from and to.";
        
        if (!progress.date) return "Okay, and on what date would you like to travel?";

        if (progress.from && progress.to && progress.date && !progress.flightId) {
            const travelDate = parseDate(progress.date);
            if (!travelDate) {
                progress.date = undefined; // Reset invalid date
                return "I'm sorry, I didn't understand that date. Please provide a date like 'tomorrow' or 'YYYY-MM-DD'.";
            }

            let flights = MOCK_FLIGHTS.filter(f => {
                const departureDate = new Date(f.departureTime);
                departureDate.setHours(0, 0, 0, 0);
                return f.departure.code.toUpperCase() === progress.from?.toUpperCase() &&
                       f.arrival.code.toUpperCase() === progress.to?.toUpperCase() &&
                       departureDate.getTime() === travelDate.getTime();
            });
            
            if (flights.length === 0) {
                const departureAirport = AIRPORTS.find(a => a.code.toUpperCase() === progress.from?.toUpperCase());
                const arrivalAirport = AIRPORTS.find(a => a.code.toUpperCase() === progress.to?.toUpperCase());

                if (!departureAirport || !arrivalAirport) return "I'm sorry, I couldn't recognize one of those airport codes. Please try again.";

                const numberOfFlightsToGenerate = Math.floor(Math.random() * 2) + 2;
                for (let i = 0; i < numberOfFlightsToGenerate; i++) {
                    const randomAirline = MOCK_FLIGHTS[Math.floor(Math.random() * MOCK_FLIGHTS.length)];
                    const departureTime = new Date(travelDate);
                    departureTime.setHours(8 + Math.floor(Math.random() * 12), [0, 15, 30, 45][Math.floor(Math.random() * 4)], 0, 0);
                    const flightDurationHours = Math.floor(Math.random() * 8) + 2;
                    const arrivalTime = new Date(departureTime.getTime() + flightDurationHours * 60 * 60 * 1000 + Math.random() * 60 * 60 * 1000);
                    const durationMinutes = Math.round((arrivalTime.getTime() - departureTime.getTime()) / (1000 * 60));
                    const hours = Math.floor(durationMinutes / 60);
                    const minutes = durationMinutes % 60;
                    const basePrice = Math.floor(Math.random() * 15000) + 4000;

                    const fakeFlight: Flight = {
                        id: crypto.randomUUID().slice(0, 5), airline: randomAirline.airline, airlineLogo: randomAirline.airlineLogo, flightNumber: `${randomAirline.flightNumber.split(' ')[0]} ${Math.floor(Math.random() * 9000) + 1000}`, departure: departureAirport, arrival: arrivalAirport, departureTime: departureTime.toISOString(), arrivalTime: arrivalTime.toISOString(), duration: `${hours}h ${minutes > 0 ? `${minutes}m` : ''}`.trim(), price: basePrice, priceBusiness: Math.round(basePrice * 2.5), priceFirst: Math.round(basePrice * 5), stops: Math.random() > 0.7 ? 1 : 0
                    };
                    flights.push(fakeFlight);
                    generatedFlightsRef.current.push(fakeFlight);
                }
            }

            if (flights.length === 0) {
                 return `I'm sorry, but I couldn't find any available flights from ${progress.from} to ${progress.to} on ${progress.date}. Would you like to try another date?`;
            }

            const options = flights.map(f => `Flight ${f.flightNumber} (${f.airline}) departing at ${new Date(f.departureTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} (ID: ${f.id})`).join('; ');
            return `Great! I found a few options for you: ${options}. Please state the ID of the flight you'd like to book.`;
        }

        if (args.flightId) {
            const flight = allFlights.find(f => f.id === args.flightId);
            if (!flight) {
                bookingProgressRef.current.flightId = undefined; // Reset invalid ID
                return "I'm sorry, that flight ID appears to be incorrect. Please provide a valid ID from the list I mentioned.";
            }
        }
        
        if (progress.flightId && !progress.flightClass) return "Okay. And which class would you like to travel in: Economy, Business, or First?";
        
        if (progress.flightClass && !progress.passengerCount) return "Got it. How many passengers will be traveling?";
        
        if (progress.passengerCount) {
             // Ensure passengers array is initialized for the correct count
            if(progress.passengers.length < progress.passengerCount) {
                 while (progress.passengers.length < progress.passengerCount) {
                    progress.passengers.push({});
                }
            }
            // Find the first passenger with missing information
            for (let i = 0; i < progress.passengerCount; i++) {
                const p = progress.passengers[i];
                const passengerNum = i + 1;
                if (!p.firstName) return `OK. Let's get the details for passenger ${passengerNum}. What is their first name?`;
                if (!p.lastName) return `Got it. What is the last name for passenger ${passengerNum}?`;
                if (!p.email) return `Thanks. And what is their email address?`;
                if (!p.passportNumber) return `Almost done. What is the passport number for ${p.firstName}?`;
            }
        }
        
        const allPassengersComplete = progress.passengerCount && progress.passengers.length === progress.passengerCount && progress.passengers.every(p => p.firstName && p.lastName && p.email && p.passportNumber);

        if (allPassengersComplete && !progress.paymentMethod) return "Great, I have all passenger details. You can pay with a Credit Card, PayPal, Google Pay, or UPI. Which would you prefer?";
        
        if (progress.paymentMethod && !args.confirmation) {
            const flight = allFlights.find(f => f.id === progress.flightId);
            if (!flight) {
                bookingProgressRef.current.flightId = undefined;
                return "Apologies, I've lost track of that specific flight. Could you please re-select your flight from the options?";
            }
            let price = flight.price;
            if (progress.flightClass === 'Business') price = flight.priceBusiness;
            if (progress.flightClass === 'First') price = flight.priceFirst;
            const total = price * (progress.passengerCount || 1);
            return `Let me confirm: Flight ${flight.flightNumber} from ${flight.departure.city} to ${flight.arrival.city} for ${progress.passengerCount} passenger(s) in ${progress.flightClass} class, paying with ${progress.paymentMethod}. The total price is ${total}. Is this correct?`;
        }

        if (args.confirmation) {
            const flight = allFlights.find(f => f.id === progress.flightId);
             if (!flight) {
                bookingProgressRef.current.flightId = undefined;
                return "Apologies, I've lost track of that specific flight. Could you please re-select your flight from the options?";
            }
            let price = flight.price;
            if (progress.flightClass === 'Business') price = flight.priceBusiness;
            if (progress.flightClass === 'First') price = flight.priceFirst;

            const newBooking: Booking = {
                id: crypto.randomUUID(), flight, seats: Array.from({ length: progress.passengerCount! }, (_, i) => `${i + 1}A`),
                passengers: progress.passengers.map(p => ({ ...p, id: crypto.randomUUID(), dateOfBirth: 'N/A', gender: 'Other' })) as Passenger[],
                flightClass: progress.flightClass!, totalPrice: price * progress.passengerCount!, bookingDate: new Date().toISOString(),
                contactEmail: progress.passengers[0].email!, contactPhone: 'N/A',
                paymentMethod: progress.paymentMethod!,
            };
            setBookings(prev => [...prev, newBooking]);
            navigate(`/confirmation/${newBooking.id}`);
            bookingProgressRef.current = { passengers: [] };
            generatedFlightsRef.current = [];
            return `Booking confirmed! I'm now redirecting you to the confirmation page. You can ask me to view all your bookings at any time by saying 'show my bookings'.`;
        }

        return "I'm sorry, I'm not sure what to do next. Could you clarify?";
    };

    const stopActiveAudio = useCallback(() => {
        activeSourcesRef.current.forEach(source => {
            try {
                source.stop();
            } catch {
                // Ignore if already stopped
            }
        });
        activeSourcesRef.current.clear();
        nextStartTimeRef.current = 0;
    }, []);

    const cleanupSession = useCallback((statusMessage?: string) => {
        if (wsRef.current) {
            const ws = wsRef.current;
            wsRef.current = null;
            ws.onopen = null;
            ws.onmessage = null;
            ws.onerror = null;
            ws.onclose = null;
            if (ws.readyState === WebSocket.OPEN) {
                try {
                    ws.send(JSON.stringify({ type: 'close' }));
                } catch {
                    // Ignore send errors during teardown
                }
                ws.close();
            } else if (ws.readyState === WebSocket.CONNECTING) {
                ws.close();
            }
        }
        if (scriptProcessorRef.current) {
            scriptProcessorRef.current.onaudioprocess = null;
            scriptProcessorRef.current.disconnect();
            scriptProcessorRef.current = null;
        }
        if (mediaStreamSourceRef.current) {
            mediaStreamSourceRef.current.disconnect();
            mediaStreamSourceRef.current = null;
        }
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
        stopActiveAudio();

        setIsListening(false);
        setStatus(statusMessage ?? 'Idle. Click the mic to start.');
        setTranscription('');
        bookingProgressRef.current = { passengers: [] };
        generatedFlightsRef.current = [];
    }, [stopActiveAudio]);

    const startAssistant = async () => {
        setIsListening(true);
        setStatus('Waking up...');
        setTranscription('');
        bookingProgressRef.current = { passengers: [] };
        generatedFlightsRef.current = [];

        try {
            // Lazily create and reuse AudioContexts
            if (!outputAudioContextRef.current) {
                outputAudioContextRef.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)({ sampleRate: 24000 });
            }
            if (outputAudioContextRef.current.state === 'suspended') {
                await outputAudioContextRef.current.resume();
            }

            const greetingResponse = await fetch('/api/gemini/tts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    text: 'Hello, I am Aero, your voice assistant. How can I help you today? You can ask me to book a flight or ask questions about travel policies.'
                }),
            });
            const greetingData = await greetingResponse.json().catch(() => ({}));
            if (!greetingResponse.ok) {
                cleanupSession(typeof greetingData.error === 'string' ? greetingData.error : 'Unable to start voice assistant.');
                return;
            }
            const greetingAudioB64 = typeof greetingData.audio === 'string' ? greetingData.audio : '';
            if (greetingAudioB64 && outputAudioContextRef.current) {
                const audioBuffer = await decodeAudioData(decode(greetingAudioB64), outputAudioContextRef.current, 24000, 1);
                const source = outputAudioContextRef.current.createBufferSource();
                source.buffer = audioBuffer;
                source.connect(outputAudioContextRef.current.destination);
                source.addEventListener('ended', () => activeSourcesRef.current.delete(source));
                activeSourcesRef.current.add(source);
                source.start();
            }

            let stream: MediaStream;
            try {
                stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            } catch (micError) {
                console.error('Microphone access error:', micError);
                cleanupSession('Could not access microphone.');
                return;
            }
            streamRef.current = stream;

            if (!inputAudioContextRef.current) {
                inputAudioContextRef.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)({ sampleRate: 16000 });
            }
            if (inputAudioContextRef.current.state === 'suspended') {
                await inputAudioContextRef.current.resume();
            }

            nextStartTimeRef.current = 0;

            const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
            const ws = new WebSocket(`${wsProtocol}//${window.location.host}/api/live`);
            wsRef.current = ws;

            let hadError = false;

            const startMicStreaming = () => {
                if (!inputAudioContextRef.current || !streamRef.current || scriptProcessorRef.current) return;
                mediaStreamSourceRef.current = inputAudioContextRef.current.createMediaStreamSource(streamRef.current);
                scriptProcessorRef.current = inputAudioContextRef.current.createScriptProcessor(4096, 1, 1);
                scriptProcessorRef.current.onaudioprocess = (audioProcessingEvent) => {
                    const activeWs = wsRef.current;
                    if (!activeWs || activeWs.readyState !== WebSocket.OPEN) return;
                    const pcmPayload = createPcmPayload(audioProcessingEvent.inputBuffer.getChannelData(0));
                    activeWs.send(JSON.stringify({ type: 'audio', ...pcmPayload }));
                };
                mediaStreamSourceRef.current.connect(scriptProcessorRef.current);
                scriptProcessorRef.current.connect(inputAudioContextRef.current.destination);
            };

            ws.onmessage = async (event) => {
                let message: LiveServerPayload;
                try {
                    message = JSON.parse(event.data as string);
                } catch {
                    return;
                }

                if (message.type === 'ready') {
                    setStatus('Listening...');
                    startMicStreaming();
                    return;
                }

                if (message.type === 'inputTranscription' && message.text) {
                    setTranscription(prev => prev + message.text);
                    return;
                }

                if (message.type === 'turnComplete') {
                    setTranscription('');
                    return;
                }

                if (message.type === 'interrupted') {
                    stopActiveAudio();
                    return;
                }

                if (message.type === 'toolCall' && Array.isArray(message.functionCalls)) {
                    const functionResponses: { id?: string; name?: string; response: { result: string } }[] = [];
                    for (const fc of message.functionCalls) {
                        let result = '';
                        const args = fc.args ?? {};
                        if (fc.name === 'bookFlightAndGatherDetails') {
                            result = bookFlightHandler(args as Partial<BookingProgress & { confirmation?: boolean }>);
                        } else if (fc.name === 'getGeneralFlightInformation') {
                            result = generalInfoHandler(args as { query: string });
                        } else if (fc.name === 'viewMyBookings') {
                            result = viewBookingsHandler();
                        }

                        if (result) {
                            functionResponses.push({
                                id: fc.id,
                                name: fc.name,
                                response: { result },
                            });
                        }
                    }

                    if (functionResponses.length > 0 && wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
                        wsRef.current.send(JSON.stringify({ type: 'toolResponse', functionResponses }));
                    }
                    return;
                }

                if (message.type === 'audio' && message.data && outputAudioContextRef.current) {
                    const ctx = outputAudioContextRef.current;
                    nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
                    const audioBuffer = await decodeAudioData(decode(message.data), ctx, 24000, 1);
                    const source = ctx.createBufferSource();
                    source.buffer = audioBuffer;
                    source.connect(ctx.destination);
                    source.addEventListener('ended', () => activeSourcesRef.current.delete(source));
                    source.start(nextStartTimeRef.current);
                    nextStartTimeRef.current += audioBuffer.duration;
                    activeSourcesRef.current.add(source);
                    return;
                }

                if (message.type === 'error') {
                    hadError = true;
                    console.error('Live session error:', message.error);
                    cleanupSession(message.error || 'Error occurred.');
                }
            };

            ws.onerror = (event) => {
                hadError = true;
                console.error('Live WebSocket error:', event);
                cleanupSession('Error occurred.');
            };

            ws.onclose = () => {
                if (!hadError && wsRef.current === ws) {
                    cleanupSession();
                }
            };
        } catch (err) {
            console.error('Error starting voice assistant:', err);
            cleanupSession('Unable to start voice assistant.');
        }
    };

    const toggleListen = () => {
        if (isListening) cleanupSession();
        else startAssistant();
    };
    
    useEffect(() => {
        // This effect handles the final cleanup when the component unmounts.
        return () => {
            cleanupSession(); // Clean up session/streams first
            if (inputAudioContextRef.current && inputAudioContextRef.current.state !== 'closed') {
                inputAudioContextRef.current.close().catch(console.error);
            }
            if (outputAudioContextRef.current && outputAudioContextRef.current.state !== 'closed') {
                outputAudioContextRef.current.close().catch(console.error);
            }
        };
    }, [cleanupSession]);

    if (!isOpen) {
        return (
             <button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-6 left-6 bg-secondary text-white p-4 rounded-full shadow-lg hover:opacity-90 transition-transform duration-300 transform hover:scale-110 z-50"
                aria-label="Open Voice Assistant"
            >
                <Mic size={28} />
            </button>
        );
    }

    return (
        <div className="fixed bottom-6 left-6 w-80 min-h-[15rem] bg-white rounded-lg shadow-2xl flex flex-col z-50 animate-fade-in">
            <header className="bg-secondary text-white p-4 flex justify-between items-center rounded-t-lg">
                <div className="flex items-center gap-2">
                    <Bot size={20} />
                    <h3 className="font-semibold">Voice Assistant</h3>
                </div>
                <button onClick={() => { setIsOpen(false); cleanupSession(); }} aria-label="Close Voice Assistant">
                    <X size={20} />
                </button>
            </header>
            <div className="flex-1 p-4 flex flex-col items-center justify-center text-center">
                <button onClick={toggleListen} className={`relative w-24 h-24 rounded-full flex items-center justify-center transition-colors duration-300 ${isListening ? 'bg-red-500 text-white' : 'bg-green-500 text-white'}`}>
                    {isListening ? <MicOff size={40} /> : <Mic size={40} />}
                    {isListening && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>}
                </button>
                <p className="mt-4 font-medium text-slate-700">{status}</p>
                <p className="mt-2 text-sm text-slate-500 min-h-[2.5rem]">{transcription}</p>
            </div>
        </div>
    );
};

export default VoiceAssistant;