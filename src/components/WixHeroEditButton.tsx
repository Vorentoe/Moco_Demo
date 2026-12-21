import { Pencil } from 'lucide-react';

interface WixHeroEditButtonProps {
  onClick?: () => void;
  inverted?: boolean;
  label?: string;
}

export function WixHeroEditButton({
  onClick,
  inverted = false,
  label = 'Edit hero & header',
}: WixHeroEditButtonProps) {
  if (!onClick) return null;

  return (
    <div className="mb-3 flex items-center justify-between gap-2">
      <button
        type="button"
        onClick={onClick}
        className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
          inverted
            ? 'bg-white text-slate-900 border-white/80 hover:bg-slate-100 shadow-sm'
            : 'btn-civic-primary border-transparent shadow-sm'
        }`}
      >
        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{label}</span>
      </button>
      <span
        className={`text-[11px] font-medium ${
          inverted ? 'text-white/85' : 'text-muted-ink'
        }`}
      >
        Click to edit headline, intro, or hero photo
      </span>
    </div>
  );
}
