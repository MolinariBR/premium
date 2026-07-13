import { Link } from 'react-router-dom'

export default function Logo({ light = true }: { light?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2.5 group">
      <div className="relative flex items-center justify-center h-10 w-10 rounded-xl bg-white/[0.08]">
        <img
          src="/assets/Icone/icone.png"
          alt="Premium Lub"
          className="h-7 w-7 object-contain brightness-0 invert"
        />
      </div>
      <div className="flex flex-col leading-none">
        <span className={`font-display text-lg font-extrabold tracking-tight ${light ? 'text-white' : 'text-slate-900'}`}>
          PREMIUM
          <span className="text-[#f5c518]">LUB</span>
        </span>
        <span className={`text-[9px] font-medium tracking-[0.2em] ${light ? 'text-white/40' : 'text-slate-500'}`}>
          SOLUÇÃO EM LUBRIFICANTES
        </span>
      </div>
    </Link>
  )
}
