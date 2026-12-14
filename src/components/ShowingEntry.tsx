import React from 'react';
import type { ShowingInfo } from '../types';
import { cn } from '../utils/cn';

export type ShowingClick = (clicked: { date: string; time: string; showing: ShowingInfo }) => void;

interface Props {
  cinema: string;
  variants: string[];
  colorClass: string;
  label: string;
  onClick: () => void;
  uncertain?: boolean;
  edition?: string | null;
}

const ShowingEntry: React.FC<Props> = ({ cinema, variants, colorClass, label, onClick, uncertain, edition }) => (
  <button
    onClick={onClick}
    className={cn(
      'flex max-w-full min-w-0 items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium leading-4 transition-opacity hover:opacity-80 sm:max-w-[240px]',
      colorClass
    )}
    title={[cinema, ...variants, edition, uncertain && 'Source descriptions disagree; verify with the cinema'].filter(Boolean).join(' · ')}
  >
    <span className="min-w-0 whitespace-normal text-left [overflow-wrap:anywhere]">{label}</span>
    {(uncertain || edition || variants.length > 0) && (
      <span className="ml-auto flex shrink-0 items-center gap-1.5 text-right">
        {uncertain && <span className="text-[10px] font-medium">Check version</span>}
        {edition && <span className="text-[10px] opacity-70">{edition}</span>}
        {variants.length > 0 && (
          <span className="whitespace-nowrap text-[11px] font-semibold opacity-70">
            {variants.join(' ')}
          </span>
        )}
      </span>
    )}
  </button>
);

export default ShowingEntry;
