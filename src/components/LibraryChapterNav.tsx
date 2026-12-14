import React from 'react';
import { PageId } from '../types';

interface LibraryChapterNavProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
}

const LIBRARY_CHAPTERS: Array<{ id: PageId; label: string }> = [
  { id: 'explore', label: 'Explore Hub' },
  { id: 'history', label: 'History' },
  { id: 'artists', label: 'Artists' },
  { id: 'instruments', label: 'Instruments' },
  { id: 'theory', label: 'Theory' },
  { id: 'genres', label: 'Genres' },
  { id: 'production', label: 'Production' },
  { id: 'songs', label: 'Songs & Albums' },
  { id: 'technology', label: 'Technology' },
];

export const LibraryChapterNav: React.FC<LibraryChapterNavProps> = ({
  activePage,
  onNavigate,
}) => {
  return (
    <div className="border-b border-[#B9C1CE]/12 bg-[#303849]/65 px-4 sm:px-8 shrink-0">
      <nav
        aria-label="Music Library chapters"
        className="max-w-5xl mx-auto flex items-center gap-1 overflow-x-auto py-2.5 no-scrollbar"
      >
        {LIBRARY_CHAPTERS.map((chapter) => {
          const isActive = activePage === chapter.id;
          return (
            <button
              key={chapter.id}
              type="button"
              onClick={() => onNavigate(chapter.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-[#9B8AE8] text-[#1D222D] font-semibold'
                  : 'text-[#B9C1CE] hover:text-[#F1F2F6] hover:bg-[#343F50]/80'
              }`}
            >
              {chapter.label}
            </button>
          );
        })}
      </nav>
    </div>
  );
};
