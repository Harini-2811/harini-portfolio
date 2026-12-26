/*
  Harini V monogram: an "HV" cut out of a cream tile (the same rounded square as the background tiles),
  with an offset outline behind it, like the frame around the home photo.
  On hover the tile slides into its outline.
*/
export const HV_PATH =
  'M7 12h4v7h5v-7h4v18h-4v-7h-5v7H7zM22 12h4l3 12 3-12h4l-5 18h-4z';

export default function Logo({ className = 'h-10 w-10' }) {
  return (
    <svg viewBox="0 0 48 48" className={`group/logo overflow-visible ${className}`} aria-hidden="true">
      {/* offset outline */}
      <rect x="5" y="5" width="38" height="38" rx="9" fill="none" stroke="#EADBC3" strokeOpacity="0.45" strokeWidth="1.5" />
      {/* cream tile with the letters cut out */}
      <g className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/logo:translate-x-[3px] group-hover/logo:translate-y-[3px]">
        <path fill="#EADBC3" fillRule="evenodd" d={`M11 2h20a9 9 0 0 1 9 9v20a9 9 0 0 1-9 9H11a9 9 0 0 1-9-9V11a9 9 0 0 1 9-9z${HV_PATH}`} />
      </g>
    </svg>
  );
}
