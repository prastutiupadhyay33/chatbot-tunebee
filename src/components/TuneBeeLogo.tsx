import React from 'react';

interface TuneBeeLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

export const TuneBeeLogo: React.FC<TuneBeeLogoProps> = ({
  size = 'md',
  showText = true,
}) => {
  const iconDimensions =
    size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  const textSize =
    size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <div className="inline-flex items-center gap-2.5 select-none shrink-0">
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={iconDimensions}
        aria-hidden="true"
      >
        <rect
          x="1"
          y="1"
          width="38"
          height="38"
          rx="10"
          fill="#252B38"
          stroke="#9B8AE8"
          strokeOpacity="0.45"
          strokeWidth="1.5"
        />
        {/* Subtle sound-wave bars & concentric resonance arc */}
        <path
          d="M7 22V18M11 25V15"
          stroke="#75C9C0"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M29.5 14.5C31.4 16.4 32.5 18.6 32.5 21C32.5 23.4 31.4 25.6 29.5 27.5"
          stroke="#E8C46A"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M32.8 11.8C35.4 14.3 36.8 17.5 36.8 21C36.8 24.5 35.4 27.7 32.8 30.2"
          stroke="#75C9C0"
          strokeOpacity="0.6"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {/* Musical eighth note core */}
        <ellipse
          cx="18.2"
          cy="26.2"
          rx="4.2"
          ry="3.1"
          transform="rotate(-16 18.2 26.2)"
          fill="#9B8AE8"
        />
        <path
          d="M21.8 25.2V11.2L29.2 13.4V17.2L21.8 15"
          stroke="#F1F2F6"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {showText && (
        <span
          className={`font-display font-bold tracking-tight text-[#F1F2F6] whitespace-nowrap ${textSize}`}
        >
          Tune<span className="text-[#9B8AE8]">Bee</span>
        </span>
      )}
    </div>
  );
};
