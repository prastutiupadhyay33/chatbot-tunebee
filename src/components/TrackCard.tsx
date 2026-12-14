import React from 'react';
import { Disc3, ExternalLink } from 'lucide-react';
import { CatalogTrack } from '../types';

interface TrackCardProps {
  track: CatalogTrack;
  surface?: 'card' | 'inset';
  linkLabel?: string;
}

export const TrackCard: React.FC<TrackCardProps> = ({
  track,
  surface = 'card',
  linkLabel = 'Open',
}) => {
  const containerClass =
    surface === 'inset'
      ? 'bg-[#303849] border border-[#B9C1CE]/14 rounded-xl p-3.5 space-y-2.5'
      : 'bg-[#343F50] border border-[#B9C1CE]/14 rounded-2xl p-4 space-y-3';

  return (
    <article className={containerClass}>
      <div className="flex items-start gap-3">
        {track.artworkUrl ? (
          <img
            src={track.artworkUrl}
            alt={`${track.title} artwork`}
            referrerPolicy="no-referrer"
            className="w-13 h-13 rounded-lg object-cover shrink-0 bg-[#252B38]"
          />
        ) : (
          <div className="w-13 h-13 rounded-lg bg-[#252B38] flex items-center justify-center shrink-0">
            <Disc3 className="w-5 h-5 text-[#9B8AE8]" />
          </div>
        )}

        <div className="min-w-0 flex-1 space-y-0.5">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display text-[15px] font-semibold text-[#F1F2F6] truncate">
              {track.title}
            </h3>
            {track.trackViewUrl && (
              <a
                href={track.trackViewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#75C9C0] hover:text-[#E8C46A] whitespace-nowrap shrink-0"
              >
                <span>{linkLabel}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>

          <p className="text-xs text-[#B9C1CE] truncate">
            {track.artist} · {track.album}
            {track.year ? ` (${track.year})` : ''}
          </p>

          {track.matchReason && (
            <p className="text-xs text-[#E8C46A]/95 pt-0.5 leading-snug">
              {track.matchReason}
            </p>
          )}
        </div>
      </div>

      {track.previewUrl && (
        <audio
          controls
          preload="none"
          src={track.previewUrl}
          className="w-full h-8"
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#B9C1CE]/75 pt-2 border-t border-[#B9C1CE]/10">
        <span>
          {track.source}
          {track.genre ? ` · ${track.genre}` : ''}
        </span>
        {track.musicBrainzId && (
          <span className="font-mono text-[#E8C46A]/80 truncate max-w-[190px]">
            MBID: {track.musicBrainzId}
          </span>
        )}
      </div>
    </article>
  );
};
