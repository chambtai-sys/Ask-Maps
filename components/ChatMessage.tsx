import React from 'react';
import ReactMarkdown from 'react-markdown';
import { Bot, User, Map as MapIcon, Loader2 } from 'lucide-react';
import { Message } from '../types';
import PlaceCard from './PlaceCard';
import SourceChip from './SourceChip';

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === 'user';
  
  // Group maps and web chunks
  const mapChunks = message.groundingChunks?.filter(c => c.maps?.title && c.maps?.uri).map(c => c.maps!) || [];
  const webChunks = message.groundingChunks?.filter(c => c.web?.title && c.web?.uri).map(c => c.web!) || [];

  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'} mb-6`}>
      <div className={`flex max-w-[90%] md:max-w-[80%] gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        
        {/* Avatar */}
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
          isUser ? 'bg-primary text-white' : 'bg-emerald-600 text-white'
        }`}>
          {isUser ? <User size={16} /> : <MapIcon size={16} />}
        </div>

        {/* Content */}
        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} min-w-0 overflow-hidden`}>
          <div className={`px-4 py-3 rounded-2xl ${
            isUser 
              ? 'bg-primary text-white rounded-tr-none' 
              : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-sm'
          }`}>
            {message.isLoading ? (
              <div className="flex items-center gap-2">
                 <Loader2 className="animate-spin" size={16} />
                 <span className="text-sm opacity-80">Searching nearby...</span>
              </div>
            ) : (
              <div className={`prose prose-sm max-w-none ${isUser ? 'prose-invert' : 'prose-slate'}`}>
                <ReactMarkdown>{message.text}</ReactMarkdown>
              </div>
            )}
          </div>

          {/* Grounding Data Display */}
          {!isUser && !message.isLoading && (
            <div className="mt-3 w-full space-y-3">
              
              {/* Maps Results */}
              {mapChunks.length > 0 && (
                <div className="flex flex-col gap-2">
                  <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider ml-1">
                    Places Found
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full">
                    {mapChunks.map((place, idx) => (
                      <PlaceCard key={idx} place={place} />
                    ))}
                  </div>
                </div>
              )}

              {/* Web Sources */}
              {webChunks.length > 0 && (
                <div className="flex flex-col gap-2">
                  <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider ml-1">
                    Sources
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {webChunks.map((web, idx) => (
                      <SourceChip key={idx} source={web} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;
