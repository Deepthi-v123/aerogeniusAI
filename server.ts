import 'dotenv/config';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response } from 'express';
import { WebSocketServer, WebSocket } from 'ws';
import { GoogleGenAI, Modality, Type } from '@google/genai';
import type { FunctionDeclaration, LiveServerMessage } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

let cachedAi: GoogleGenAI | null = null;
let cachedAudioAi: GoogleGenAI | null = null;
let cachedLiveAi: GoogleGenAI | null = null;

function requireApiKey(): string {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new HttpError(
      503,
      'Gemini API key is not configured on the server. Please add GEMINI_API_KEY in Settings > Secrets.'
    );
  }
  return apiKey;
}

function getAi(): GoogleGenAI {
  const apiKey = requireApiKey();
  if (!cachedAi) {
    cachedAi = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return cachedAi;
}

function getAudioAi(): GoogleGenAI {
  const apiKey = requireApiKey();
  if (!cachedAudioAi) {
    cachedAudioAi = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return cachedAudioAi;
}

function getLiveAi(): GoogleGenAI {
  const apiKey = requireApiKey();
  if (!cachedLiveAi) {
    cachedLiveAi = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return cachedLiveAi;
}

function formatError(err: unknown): { status: number; message: string } {
  if (err instanceof HttpError) {
    return { status: err.status, message: err.message };
  }
  let rawMessage = err instanceof Error ? err.message : 'Unexpected server error.';
  try {
    const parsed = JSON.parse(rawMessage);
    if (typeof parsed?.error?.message === 'string') {
      rawMessage = parsed.error.message;
    } else if (typeof parsed?.message === 'string') {
      rawMessage = parsed.message;
    }
  } catch {
    // Keep raw message if not JSON
  }

  const maybeStatus =
    typeof err === 'object' && err !== null && 'status' in err && typeof err.status === 'number'
      ? err.status
      : undefined;

  if (
    rawMessage.includes('API_KEY_INVALID') ||
    rawMessage.includes('PERMISSION_DENIED') ||
    maybeStatus === 403
  ) {
    return {
      status: 403,
      message: 'Invalid or unauthorized Gemini API key. Please check GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (rawMessage.includes('RESOURCE_EXHAUSTED') || maybeStatus === 429) {
    return {
      status: 429,
      message: 'API quota exceeded. Please try again shortly or check your billing settings in Settings > Secrets.',
    };
  }
  if (maybeStatus && maybeStatus >= 400 && maybeStatus < 600) {
    return { status: maybeStatus, message: rawMessage };
  }
  return { status: 500, message: rawMessage || 'An error occurred while communicating with the AI service.' };
}

const DEFAULT_GREETING_TEXT =
  'Hello, I am Aero, your voice assistant. How can I help you today? You can ask me to book a flight or ask questions about travel policies.';

const VOICE_SYSTEM_INSTRUCTION = `You are a sophisticated airline assistant named Aero. Your goal is to be helpful and conversational. You have three primary capabilities accessed via tools:

1.  **Flight Booking:** If the user wants to book a flight, use the 'bookFlightAndGatherDetails' tool. Your process MUST follow this exact sequence:
    a. First, get the departure city, arrival city, and date of travel.
    b. Second, present the flight options the system provides and wait for the user to select one by its ID.
    c. Third, ask for the travel class (e.g., Economy).
    d. Fourth, ask for the total number of passengers.
    e. Fifth, for each passenger, ask for their first name, last name, email, and passport number, one piece of information at a time.
    f. Sixth, ask for the payment method. The available options are Credit Card, PayPal, Google Pay, or UPI.
    g. Finally, summarize all the details and ask for a final confirmation before booking.

2.  **General Information:** If the user asks any other question related to travel, such as luggage allowance, cancellation policies, check-in information, pet policies, or anything else, you MUST use the 'getGeneralFlightInformation' tool.

3.  **View Bookings:** If the user asks to see their tickets or view their bookings, use the 'viewMyBookings' tool.

First, greet the user and ask how you can help. Based on their response, decide which tool is appropriate. Do not mix the tools. If they ask a general question during a booking, answer it using the information tool, and then gently guide them back to the booking process.`;

const bookFlightAndGatherDetails: FunctionDeclaration = {
  name: 'bookFlightAndGatherDetails',
  description:
    'Finds and books a flight, gathering necessary details from the user step-by-step if they are not provided. This is the primary tool for flight booking.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      from: { type: Type.STRING, description: 'The 3-letter airport code for the departure city.' },
      to: { type: Type.STRING, description: 'The 3-letter airport code for the arrival city.' },
      date: {
        type: Type.STRING,
        description: "The desired date of travel. Can be a specific date like '2024-09-12' or a relative term like 'tomorrow'.",
      },
      flightId: {
        type: Type.STRING,
        description:
          'The ID of the flight chosen by the user. This should ONLY be provided after the user has been presented with flight options and has selected one. Do not ask for this directly; the tool will provide the options first.',
      },
      flightClass: { type: Type.STRING, description: 'The travel class, e.g., "Economy", "Business".' },
      passengerCount: { type: Type.NUMBER, description: 'The total number of passengers.' },
      passengers: {
        type: Type.ARRAY,
        description:
          'The COMPLETE array of all passenger details gathered so far. When adding new information for a passenger, update their object in the array and send the entire updated array. A passenger object can be partial.',
        items: {
          type: Type.OBJECT,
          properties: {
            firstName: { type: Type.STRING },
            lastName: { type: Type.STRING },
            email: { type: Type.STRING },
            passportNumber: { type: Type.STRING },
          },
        },
      },
      paymentMethod: {
        type: Type.STRING,
        description: 'The user\'s preferred payment method (e.g., "Credit Card", "PayPal", "Google Pay", "UPI").',
      },
      confirmation: {
        type: Type.BOOLEAN,
        description: 'Set to true when the user confirms all details and is ready to finalize the booking.',
      },
    },
  },
};

const getGeneralFlightInformation: FunctionDeclaration = {
  name: 'getGeneralFlightInformation',
  description:
    'Provides answers to general questions about airline policies, such as luggage allowance, cancellation rules, and check-in procedures. Use this for any non-booking related query.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      query: {
        type: Type.STRING,
        description: 'The user\'s specific question, for example, "What is the luggage limit?" or "How can I cancel my flight?".',
      },
    },
    required: ['query'],
  },
};

const viewMyBookings: FunctionDeclaration = {
  name: 'viewMyBookings',
  description: 'Navigates the user to the "My Bookings" page to see all their past and upcoming flight bookings.',
  parameters: {
    type: Type.OBJECT,
    properties: {},
  },
};

function isAllowedOrigin(req: http.IncomingMessage): boolean {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    const originHost = new URL(origin).host.toLowerCase();
    const allowedHosts = [req.headers['x-forwarded-host'], req.headers.host]
      .flatMap((value) => (typeof value === 'string' ? value.split(',') : []))
      .map((value) => value.trim().toLowerCase())
      .filter(Boolean);
    if (allowedHosts.length === 0) return true;
    return allowedHosts.includes(originHost);
  } catch {
    return false;
  }
}

function sendJson(ws: WebSocket, payload: Record<string, unknown>): void {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/gemini/text', async (req: Request, res: Response) => {
    try {
      const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
      const systemInstruction =
        typeof req.body?.systemInstruction === 'string' ? req.body.systemInstruction.trim() : undefined;

      if (!prompt || prompt.length > 20000) {
        res.status(400).json({ error: 'Prompt must be a non-empty string under 20,000 characters.' });
        return;
      }
      if (systemInstruction && systemInstruction.length > 4000) {
        res.status(400).json({ error: 'System instruction is too long.' });
        return;
      }

      const ai = getAi();
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: prompt,
        ...(systemInstruction ? { system_instruction: systemInstruction } : {}),
        store: false,
      });

      res.json({ text: interaction.output_text ?? '' });
    } catch (err) {
      console.error('Error in /api/gemini/text:', err);
      const { status, message } = formatError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/gemini/tts', async (req: Request, res: Response) => {
    try {
      const requestedText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      const text = requestedText || DEFAULT_GREETING_TEXT;
      if (text.length > 2000) {
        res.status(400).json({ error: 'Text must be under 2,000 characters.' });
        return;
      }

      const audioAi = getAudioAi();
      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: text,
        response_format: {
          type: 'audio',
          mime_type: 'audio/l16',
          sample_rate: 24000,
        },
        generation_config: {
          speech_config: [
            {
              language: 'en-US',
              voice: 'Zephyr',
            },
          ],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        res.status(502).json({ error: 'No audio was returned by the speech service.' });
        return;
      }

      res.json({
        audio: audio.data,
        mimeType: audio.mime_type || 'audio/l16;rate=24000',
      });
    } catch (err) {
      console.error('Error in /api/gemini/tts:', err);
      const { status, message } = formatError(err);
      res.status(status).json({ error: message });
    }
  });

  if (IS_PRODUCTION) {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((req: Request, res: Response, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const server = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true, maxPayload: 2 * 1024 * 1024 });

  server.on('upgrade', (req, socket, head) => {
    let pathname = '';
    try {
      pathname = new URL(req.url || '/', 'http://localhost').pathname;
    } catch {
      socket.destroy();
      return;
    }

    if (pathname !== '/api/live') {
      return;
    }

    if (!isAllowedOrigin(req)) {
      socket.write('HTTP/1.1 403 Forbidden\r\n\r\n');
      socket.destroy();
      return;
    }

    wss.handleUpgrade(req, socket, head, (ws) => {
      wss.emit('connection', ws, req);
    });
  });

  wss.on('connection', async (clientWs: WebSocket) => {
    let closed = false;
    let session: Awaited<ReturnType<ReturnType<typeof getLiveAi>['live']['connect']>> | null = null;

    const closeSession = () => {
      if (closed) return;
      closed = true;
      if (session) {
        try {
          session.close();
        } catch (err) {
          console.error('Error closing Live session:', err);
        }
        session = null;
      }
    };

    clientWs.on('close', closeSession);
    clientWs.on('error', (err) => {
      console.error('Client WebSocket error:', err);
      closeSession();
    });

    try {
      const liveAi = getLiveAi();
      session = await liveAi.live.connect({
        model: 'gemini-4-live',
        callbacks: {
          onopen: () => {
            sendJson(clientWs, { type: 'ready' });
          },
          onmessage: (message: LiveServerMessage) => {
            if (message.serverContent?.inputTranscription?.text) {
              sendJson(clientWs, {
                type: 'inputTranscription',
                text: message.serverContent.inputTranscription.text,
              });
            }
            if (message.serverContent?.turnComplete) {
              sendJson(clientWs, { type: 'turnComplete' });
            }
            if (message.serverContent?.interrupted) {
              sendJson(clientWs, { type: 'interrupted' });
            }
            if (message.toolCall?.functionCalls && message.toolCall.functionCalls.length > 0) {
              sendJson(clientWs, {
                type: 'toolCall',
                functionCalls: message.toolCall.functionCalls.map((fc) => ({
                  id: fc.id,
                  name: fc.name,
                  args: fc.args ?? {},
                })),
              });
            }
            for (const part of message.serverContent?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                sendJson(clientWs, {
                  type: 'audio',
                  data: part.inlineData.data,
                });
              }
            }
          },
          onerror: (event) => {
            console.error('Gemini Live session error:', event);
            sendJson(clientWs, {
              type: 'error',
              error: 'Live voice session encountered an error.',
            });
            closeSession();
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.close();
            }
          },
          onclose: () => {
            closeSession();
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.close();
            }
          },
        },
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Zephyr' },
            },
          },
          systemInstruction: VOICE_SYSTEM_INSTRUCTION,
          tools: [
            {
              functionDeclarations: [
                bookFlightAndGatherDetails,
                getGeneralFlightInformation,
                viewMyBookings,
              ],
            },
          ],
        },
      });
    } catch (err) {
      console.error('Failed to initialize Gemini Live session:', err);
      const { message } = formatError(err);
      sendJson(clientWs, { type: 'error', error: message });
      closeSession();
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.close();
      }
      return;
    }

    clientWs.on('message', (rawData) => {
      if (closed || !session) return;
      try {
        const parsed = JSON.parse(rawData.toString());
        if (!parsed || typeof parsed !== 'object') return;

        if (parsed.type === 'audio' && typeof parsed.data === 'string') {
          if (parsed.data.length === 0 || parsed.data.length > 512_000) return;
          const mimeType =
            typeof parsed.mimeType === 'string' && parsed.mimeType.startsWith('audio/pcm')
              ? parsed.mimeType
              : 'audio/pcm;rate=16000';
          session.sendRealtimeInput({
            audio: { data: parsed.data, mimeType },
          });
        } else if (parsed.type === 'toolResponse' && Array.isArray(parsed.functionResponses)) {
          const validResponses = parsed.functionResponses.filter(
            (item: unknown): item is { id?: string; name?: string; response: Record<string, unknown> } =>
              typeof item === 'object' &&
              item !== null &&
              'response' in item &&
              typeof (item as { response?: unknown }).response === 'object' &&
              (item as { response?: unknown }).response !== null
          );
          if (validResponses.length > 0) {
            session.sendToolResponse({
              functionResponses: validResponses,
            });
          }
        } else if (parsed.type === 'close') {
          closeSession();
          if (clientWs.readyState === WebSocket.OPEN) {
            clientWs.close();
          }
        }
      } catch (err) {
        console.error('Error handling Live client message:', err);
      }
    });
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`AeroGenius AI server listening on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
