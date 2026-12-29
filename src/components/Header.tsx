import { cn } from "../utils/cn";
import { MoonIcon, SunIcon, VolumeIcon, VolumeOffIcon } from "./icons";

interface Props {
  theme: "light" | "dark";
  speed: number;
  onSpeed: () => void;
  voice: boolean;
  onVoice: () => void;
  voiceSupported: boolean;
}

export function Header({ theme, speed, onSpeed, voice, onVoice, voiceSupported }: Props) {
  return (
    <header className="relative z-10 flex items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className="grid size-11 place-items-center rounded-2xl bg-brand text-white shadow-[0_12px_28px_-8px_var(--glow)]">
            <span className="font-display text-[22px] font-bold leading-none">π</span>
          </div>
          <span className="absolute -right-1 -top-1 size-3.5 rounded-full border-2 border-bg bg-azure" />
        </div>
        <div className="leading-tight">
          <h1 className="font-display text-[22px] font-extrabold tracking-tight text-ink">
            Numi<span className="text-primary">.</span>
          </h1>
          <p className="hidden text-[12px] font-medium tracking-wide text-muted sm:block">Your live AI maths tutor</p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5">
        <span className="glass hidden items-center gap-2 rounded-full px-3.5 py-2 text-[12px] font-bold tracking-wider text-primary sm:flex">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-azure opacity-75" />
            <span className="relative inline-flex size-2 rounded-full bg-azure" />
          </span>
          LIVE CLASS
        </span>

        <button
          onClick={onSpeed}
          title="Teaching speed"
          className="glass cursor-pointer rounded-full px-3.5 py-2 font-display text-[12px] font-bold text-ink transition hover:scale-105 hover:text-primary active:scale-95"
        >
          {speed}× speed
        </button>

        {voiceSupported && (
          <button
            onClick={onVoice}
            title={voice ? "Turn voice off" : "Read lessons aloud"}
            aria-pressed={voice}
            className={cn(
              "glass grid size-[38px] cursor-pointer place-items-center rounded-full transition hover:scale-105 active:scale-95",
              voice ? "bg-brand text-white" : "text-ink hover:text-primary",
            )}
            style={voice ? { background: "var(--grad)" } : undefined}
          >
            {voice ? <VolumeIcon width={18} height={18} /> : <VolumeOffIcon width={18} height={18} />}
          </button>
        )}

        <span
          title="Theme follows your device setting"
          className="glass flex items-center gap-2 rounded-full px-3.5 py-2 text-[12px] font-semibold text-ink"
        >
          <span className="relative grid size-[18px] place-items-center text-primary">
            <span key={theme} className="anim-pop">
              {theme === "dark" ? <MoonIcon width={16} height={16} /> : <SunIcon width={16} height={16} />}
            </span>
          </span>
          <span className="hidden sm:inline">Auto · {theme === "dark" ? "Dark" : "Light"}</span>
        </span>
      </div>
    </header>
  );
}
