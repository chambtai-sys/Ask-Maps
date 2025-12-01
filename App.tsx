import React, { useState, useRef, useEffect } from 'react';
import { Send, MapPin, MapPinOff, AlertTriangle } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import ChatMessage from './components/ChatMessage';
import { Message } from './types';
import { useGeolocation } from './hooks/useGeolocation';
import { sendMessageToGemini } from './services/geminiService';

const App: React.FC = () => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'model',
      text: "Hi! I'm Ask Maps. I can help you find places, check real-time location info, and answer questions about what's around you using Google Maps. Where are we headed?",
    }
  ]);
  const [isProcessing, setIsProcessing] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const { location, error: geoError, loading: geoLoading } = useGeolocation();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isProcessing) return;

    const userText = input.trim();
    setInput('');
    setIsProcessing(true);

    const newUserMessage: Message = {
      id: uuidv4(),
      role: 'user',
      text: userText,
    };

    setMessages(prev => [...prev, newUserMessage]);

    // Add loading placeholder
    const loadingId = uuidv4();
    const loadingMessage: Message = {
      id: loadingId,
      role: 'model',
      text: '',
      isLoading: true
    };
    setMessages(prev => [...prev, loadingMessage]);

    try {
      const response = await sendMessageToGemini(messages, userText, location);
      
      setMessages(prev => prev.map(msg => 
        msg.id === loadingId 
          ? { 
              ...msg, 
              isLoading: false, 
              text: response.text, 
              groundingChunks: response.groundingChunks 
            } 
          : msg
      ));
    } catch (error) {
      console.error("Failed to send message", error);
      setMessages(prev => prev.map(msg => 
        msg.id === loadingId 
          ? { 
              ...msg, 
              isLoading: false, 
              text: "I'm sorry, I encountered an error trying to reach Google Maps. Please try again." 
            } 
          : msg
      ));
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50 relative">
      
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-4 py-3 sticky top-0 z-10 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-emerald-600 p-2 rounded-lg text-white">
            <MapPin size={20} />
          </div>
          <div>
            <h1 className="font-bold text-slate-800 leading-tight">Ask Maps</h1>
            <p className="text-xs text-slate-500">Powered by Gemini & Google Maps</p>
          </div>
        </div>

        {/* Location Status Indicator */}
        <div className="flex items-center gap-2 text-xs font-medium">
          {geoLoading ? (
            <span className="flex items-center gap-1 text-slate-400">
              <span className="w-2 h-2 rounded-full bg-slate-400 animate-pulse"></span>
              Locating...
            </span>
          ) : geoError ? (
            <span className="flex items-center gap-1 text-amber-600" title={geoError}>
              <MapPinOff size={14} />
              <span className="hidden sm:inline">Location Disabled</span>
            </span>
          ) : (
            <span className="flex items-center gap-1 text-emerald-600">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span className="hidden sm:inline">Located</span>
            </span>
          )}
        </div>
      </header>

      {/* Main Chat Area */}
      <main className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-3xl mx-auto">
          {messages.map(msg => (
            <ChatMessage key={msg.id} message={msg} />
          ))}
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Location Warning Overlay (if strict requirement, optional) */}
      {!location && !geoLoading && geoError && messages.length < 3 && (
        <div className="absolute top-20 left-1/2 transform -translate-x-1/2 bg-amber-50 border border-amber-200 text-amber-800 px-4 py-2 rounded-full text-xs shadow-sm flex items-center gap-2 z-20 animate-fade-in-down">
          <AlertTriangle size={12} />
          <span>Enable location for best results.</span>
        </div>
      )}

      {/* Input Area */}
      <div className="bg-white border-t border-slate-200 p-4 sticky bottom-0">
        <div className="max-w-3xl mx-auto">
          <form 
            onSubmit={handleSubmit}
            className="relative flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about places nearby..."
              className="w-full bg-slate-100 border-none rounded-full py-3.5 pl-5 pr-12 text-slate-800 placeholder-slate-400 focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all shadow-inner"
              disabled={isProcessing}
            />
            <button
              type="submit"
              disabled={!input.trim() || isProcessing}
              className="absolute right-2 p-2 bg-primary text-white rounded-full hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
              aria-label="Send message"
            >
              <Send size={18} />
            </button>
          </form>
          <div className="text-center mt-2">
            <p className="text-[10px] text-slate-400">
              Ask about restaurants, traffic, parks, or local events.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
