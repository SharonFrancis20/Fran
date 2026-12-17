import type { VisualArtworkKind } from '../types/afflatus';

interface EditorialArtworkProps {
  kind: VisualArtworkKind;
  title: string;
}

export function EditorialArtwork({ kind, title }: EditorialArtworkProps) {
  switch (kind) {
    case 'tennyson-quote':
      return (
        <div className="w-full h-full bg-[#FAF8F5] text-[#292524] p-4 sm:p-6 flex flex-col justify-between select-none border border-black/5">
          <div className="text-[9px] sm:text-[10px] tracking-[0.2em] uppercase text-stone-400 font-medium">
            Literary Archive
          </div>
          <blockquote className="font-editorial italic text-[12px] sm:text-[15px] leading-[1.45] sm:leading-[1.6] text-stone-800 my-2">
            “If I had a flower for every time I thought of you, I could walk in my garden forever.”
          </blockquote>
          <div className="text-[9px] sm:text-[10px] tracking-[0.15em] uppercase text-stone-500">
            — Alfred Lord Tennyson
          </div>
        </div>
      );

    case 'botanical-potion':
      return (
        <div className="w-full h-full bg-white text-zinc-900 p-4 sm:p-5 flex flex-col items-center justify-between select-none">
          <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.2em] text-zinc-400 self-start">
            Printable Art
          </span>
          <svg
            viewBox="0 0 180 210"
            className="w-24 h-28 sm:w-32 sm:h-40 text-zinc-900"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-label={title}
          >
            {/* Sparkles */}
            <path d="M36 42 L39 51 L48 54 L39 57 L36 66 L33 57 L24 54 L33 51 Z" />
            <path d="M142 54 L144 60 L150 62 L144 64 L142 70 L140 64 L134 62 L140 60 Z" />
            {/* Cork & Neck */}
            <rect x="78" y="34" width="24" height="14" rx="3" />
            <path d="M72 48 H108" />
            <path d="M79 48 V70 C62 78 52 96 52 122 C52 152 68 172 90 172 C112 172 128 152 128 122 C128 96 118 78 101 70 V48" />
            {/* Botanical bubbles & leaf */}
            <circle cx="78" cy="116" r="11" />
            <circle cx="102" cy="128" r="8" />
            <circle cx="88" cy="144" r="6" />
            <path d="M32 132 C22 122 22 108 36 104 C44 114 42 126 32 132 Z" />
            <path d="M34 132 V170" />
          </svg>
          <span className="text-[11px] sm:text-xs font-medium text-zinc-700 text-center">
            Potion &amp; Botanical Study
          </span>
        </div>
      );

    case 'rio-duotone':
      return (
        <div
          className="w-full h-full p-4 sm:p-5 flex flex-col justify-between text-white relative overflow-hidden select-none"
          style={{
            background:
              'linear-gradient(155deg, #6d28d9 0%, #c026d3 48%, #312e81 100%)',
          }}
        >
          <div className="flex items-center justify-between text-[9px] sm:text-[10px] tracking-[0.18em] uppercase font-semibold">
            <span>Just Hold On</span>
            <span className="font-mono-tabular">01 · 04 · 98</span>
          </div>
          <div className="my-auto py-3 sm:py-6 flex flex-col items-center text-center">
            <div className="w-20 h-20 sm:w-28 sm:h-28 rounded-full border-2 border-white/40 flex items-center justify-center bg-white/10 backdrop-blur-sm">
              <span className="font-editorial italic text-2xl sm:text-3xl tracking-tight">Rio</span>
            </div>
            <p className="mt-3 text-[10px] sm:text-xs tracking-[0.14em] uppercase text-fuchsia-100/90">
              Duotone Film Grain Print
            </p>
          </div>
          <div className="pt-2.5 border-t border-white/25 flex items-center justify-between text-[9px] sm:text-[10px] font-mono-tabular tracking-wider uppercase text-white/90">
            <span>Rio De Janeiro</span>
            <span>Summer 98</span>
          </div>
        </div>
      );

    case 'autumn-marquee':
      return (
        <div
          className="w-full h-full p-4 sm:p-5 flex flex-col justify-between text-amber-50 select-none"
          style={{
            background:
              'linear-gradient(135deg, #451a03 0%, #9a3412 55%, #78350f 100%)',
          }}
        >
          <span className="text-[9px] sm:text-[10px] tracking-[0.2em] uppercase text-amber-200/80 font-medium">
            Autumn Inspo
          </span>
          <div>
            <h4 className="font-editorial text-base sm:text-xl leading-snug text-amber-50">
              Fall Movie Marathon List
            </h4>
            <p className="mt-1.5 text-[11px] sm:text-xs text-amber-100/80 leading-relaxed line-clamp-2 sm:line-clamp-none">
              Cinnamon rolls, warm cider, cozy knitwear &amp; golden candlelight evenings.
            </p>
          </div>
          <div className="flex items-center gap-1.5 pt-1.5">
            <span className="w-3 h-3 sm:w-4 sm:h-4 rounded-full bg-[#fef3c7]" />
            <span className="w-3 h-3 sm:w-4 sm:h-4 rounded-full bg-[#d97706]" />
            <span className="w-3 h-3 sm:w-4 sm:h-4 rounded-full bg-[#7c2d12]" />
            <span className="text-[10px] font-mono-tabular text-amber-200/80 ml-auto">
              35mm Edit
            </span>
          </div>
        </div>
      );

    case 'grunge-nails-grid':
      return (
        <div className="w-full h-full bg-[#0c0c0f] p-3 grid grid-cols-2 grid-rows-2 gap-2 select-none">
          {[
            { bg: 'from-zinc-800 to-zinc-950', label: 'Liquid Chrome' },
            { bg: 'from-stone-700 to-zinc-900', label: 'Matte Onyx' },
            { bg: 'from-neutral-800 to-black', label: 'Silver Studs' },
            { bg: 'from-zinc-700 to-slate-900', label: 'Aura Smoke' },
          ].map((tile) => (
            <div
              key={tile.label}
              className={`rounded-lg bg-gradient-to-br ${tile.bg} border border-white/10 p-3 flex flex-col justify-between`}
            >
              <div className="w-6 h-9 rounded-t-full mx-auto bg-gradient-to-b from-zinc-200/80 via-zinc-500/40 to-zinc-900 border border-white/20" />
              <span className="text-[10px] text-zinc-300 text-center font-medium tracking-tight">
                {tile.label}
              </span>
            </div>
          ))}
        </div>
      );

    case 'architectural-monochrome':
      return (
        <div className="w-full h-full bg-[#141418] text-zinc-100 p-5 flex flex-col justify-between relative overflow-hidden select-none">
          <svg
            viewBox="0 0 200 240"
            className="w-full h-44 text-zinc-400"
            fill="none"
            aria-label={title}
          >
            <polygon points="10,220 110,20 190,20 190,220" fill="#27272a" />
            <polygon points="10,220 110,20 110,220" fill="#3f3f46" />
            <line x1="110" y1="20" x2="110" y2="220" stroke="#e4e4e7" strokeWidth="1" />
            <rect x="132" y="75" width="32" height="80" fill="#09090b" />
          </svg>
          <div className="flex items-end justify-between border-t border-white/10 pt-3">
            <div>
              <p className="text-xs font-semibold text-zinc-100">Shadow Geometry 04</p>
              <p className="text-[11px] text-zinc-400">Brutalist Concrete Study</p>
            </div>
            <span className="text-[10px] font-mono-tabular text-zinc-400">ISO 400</span>
          </div>
        </div>
      );

    case 'retro-confection':
      return (
        <div
          className="w-full h-full p-5 flex flex-col justify-between text-slate-900 select-none"
          style={{
            background:
              'linear-gradient(160deg, #fef3c7 0%, #fce7f3 55%, #d1fae5 100%)',
          }}
        >
          <span className="text-[10px] tracking-[0.18em] uppercase text-slate-600 font-semibold">
            Vintage Bakery Print
          </span>
          <div className="my-auto flex flex-col items-center">
            <div className="w-20 h-20 rounded-full bg-rose-300/70 border-4 border-white shadow-sm flex items-center justify-center">
              <div className="w-9 h-9 rounded-full bg-emerald-200 border-2 border-white" />
            </div>
            <div className="w-0 h-0 border-l-[18px] border-l-transparent border-r-[18px] border-r-transparent border-t-[34px] border-t-amber-300 -mt-1" />
          </div>
          <div>
            <p className="font-editorial text-base font-semibold text-slate-900">
              Retro Cone Confection
            </p>
            <p className="text-[11px] text-slate-600">Pastel editorial motif</p>
          </div>
        </div>
      );

    case 'denim-color-study':
      return (
        <div className="w-full h-full bg-[#111827] text-slate-100 p-5 flex flex-col justify-between select-none">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-[0.18em] text-indigo-300 font-medium">
              Textile Palette
            </span>
            <span className="text-[10px] font-mono-tabular text-slate-400">14oz Raw</span>
          </div>
          <div className="space-y-2 my-4">
            {[
              { hex: '#1E3A8A', name: 'Indigo Warp' },
              { hex: '#3B82F6', name: 'Washed Cobalt' },
              { hex: '#F5F5F4', name: 'Ecru Weft' },
              { hex: '#B45309', name: 'Copper Rivet' },
            ].map((swatch) => (
              <div key={swatch.hex} className="flex items-center gap-3">
                <span
                  className="w-7 h-7 rounded-md shrink-0 border border-white/15"
                  style={{ backgroundColor: swatch.hex }}
                />
                <div className="min-w-0 flex-1 flex items-center justify-between text-xs">
                  <span className="text-slate-200 truncate">{swatch.name}</span>
                  <span className="font-mono-tabular text-[11px] text-slate-400">
                    {swatch.hex}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-300">Selvedge Streetwear Study</p>
        </div>
      );

    case 'kpop-stage-poster':
      return (
        <div
          className="w-full h-full p-5 flex flex-col justify-between text-white select-none"
          style={{
            background:
              'linear-gradient(140deg, #1e1b4b 0%, #4338ca 55%, #be123c 100%)',
          }}
        >
          <div className="flex items-center justify-between text-[10px] tracking-[0.2em] uppercase text-indigo-200">
            <span>Stage Lookbook</span>
            <span className="font-mono-tabular">Tour 26</span>
          </div>
          <div className="py-4">
            <p className="text-2xl font-bold tracking-tight leading-none">
              ENSEMBLE
              <br />
              ARCHIVE
            </p>
            <p className="mt-2 text-xs text-indigo-100/80">
              Leather silhouette · Electric stage contrast
            </p>
          </div>
          <div className="h-1.5 w-full rounded-full bg-white/20 overflow-hidden">
            <div className="h-full w-2/3 bg-white/80 rounded-full" />
          </div>
        </div>
      );

    case 'editorial-type-specimen':
    default:
      return (
        <div className="w-full h-full bg-[#161822] text-slate-100 p-5 flex flex-col justify-between border border-indigo-500/20 select-none">
          <span className="text-[10px] tracking-[0.2em] uppercase text-indigo-400">
            Visual System
          </span>
          <div className="my-auto py-3">
            <p className="font-editorial text-4xl italic text-white leading-none">Aa</p>
            <p className="mt-3 text-sm font-semibold text-slate-200">
              Editorial Monograph
            </p>
            <p className="mt-1 text-xs text-slate-400 leading-relaxed">
              Pairing editorial serif warmth with crisp geometric precision.
            </p>
          </div>
          <div className="text-[10px] font-mono-tabular text-slate-400 flex justify-between pt-2 border-t border-white/10">
            <span>Playfair Display</span>
            <span>Plus Jakarta</span>
          </div>
        </div>
      );
  }
}
