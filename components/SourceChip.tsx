import React from 'react';
import { ExternalLink, Globe } from 'lucide-react';
import { WebSource } from '../types';

interface SourceChipProps {
  source: WebSource;
}

const SourceChip: React.FC<SourceChipProps> = ({ source }) => {
  return (
    <a
      href={source.uri}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full text-xs font-medium transition-colors border border-slate-200"
    >
      <Globe size={12} className="text-slate-400" />
      <span className="truncate max-w-[150px]">{source.title}</span>
      <ExternalLink size={10} className="text-slate-400" />
    </a>
  );
};

export default SourceChip;
