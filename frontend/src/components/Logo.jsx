export default function Logo({ compact = false }) {
  return (
    <div className="flex items-center gap-3 select-none group">
      <div className="w-9 h-9 bg-[#141418] border border-zinc-800 group-hover:border-[#A3E635]/60 flex items-center justify-center transition-colors">
        <svg viewBox="0 0 32 32" className="w-5 h-5" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M16 3L27 7.5V15.5C27 22.1 22.3 27.9 16 29.5C9.7 27.9 5 22.1 5 15.5V7.5L16 3Z"
            stroke="#FAFAFA"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M10.5 16.5L14 20L21.5 11.5"
            stroke="#A3E635"
            strokeWidth="2.4"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
        </svg>
      </div>
      {!compact && (
        <div className="leading-none">
          <span className="font-display font-extrabold text-xl tracking-wider text-[#FAFAFA] block uppercase">
            USEMS
          </span>
          <span className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#A3E635] block mt-0.5">
            University Athletics
          </span>
        </div>
      )}
    </div>
  );
}
