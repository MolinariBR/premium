interface LogoProps {
  className?: string;
  showText?: boolean;
}

function Logo({ className = "h-11 w-11", showText = true }: LogoProps) {
  return (
    <div className="flex items-center gap-3">
      <img
        src="/assets/Logo/logo.webp"
        alt="Premium Lub"
        width={1024}
        height={1024}
        className={`shrink-0 rounded-icon object-contain ${className}`}
      />
      {showText && (
        <div className="leading-none">
          <span className="block font-display text-lg font-extrabold tracking-tight text-white">
            PREMIUM <span className="text-[#f5c518]">LUB</span>
          </span>
          <span className="block text-[9px] font-medium uppercase tracking-[0.25em] text-white/55">
            Soluções em lubrificantes
          </span>
        </div>
      )}
    </div>
  );
}

export default Logo;
