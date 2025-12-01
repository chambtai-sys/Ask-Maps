import React from 'react';
import { MapPin, Star } from 'lucide-react';
import { MapPlace } from '../types';

interface PlaceCardProps {
  place: MapPlace;
}

const PlaceCard: React.FC<PlaceCardProps> = ({ place }) => {
  // Extract a snippet if available
  const snippet = place.placeAnswerSources?.reviewSnippets?.[0]?.content;

  return (
    <a 
      href={place.uri} 
      target="_blank" 
      rel="noopener noreferrer"
      className="block group bg-white border border-slate-200 rounded-lg p-3 hover:border-primary transition-colors shadow-sm w-full max-w-sm mb-2"
    >
      <div className="flex items-start gap-3">
        <div className="bg-red-100 p-2 rounded-full text-red-600 shrink-0">
          <MapPin size={20} />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-slate-800 truncate group-hover:text-primary">
            {place.title}
          </h4>
          {snippet && (
            <p className="text-xs text-slate-500 mt-1 line-clamp-2 italic">
              "{snippet}"
            </p>
          )}
          <div className="mt-2 text-xs font-medium text-primary flex items-center gap-1">
            View on Maps
          </div>
        </div>
      </div>
    </a>
  );
};

export default PlaceCard;
