import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Box, 
  Activity, 
  Sparkles, 
  Compass, 
  Sliders, 
  ChevronUp
} from 'lucide-react';
import { ThreeBgStyle, ThreeBgIntensity } from './ThreeBackground';

interface ThreeBgWidgetProps {
  enabled: boolean;
  onToggleEnabled: () => void;
  style: ThreeBgStyle;
  onSelectStyle: (style: ThreeBgStyle) => void;
  intensity: ThreeBgIntensity;
  onSelectIntensity: (intensity: ThreeBgIntensity) => void;
  onOpenModal: () => void;
}

export const ThreeBgWidget: React.FC<ThreeBgWidgetProps> = ({
  enabled,
  onToggleEnabled,
  style,
  onSelectStyle,
  onOpenModal,
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const widgetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isExpanded) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (widgetRef.current && !widgetRef.current.contains(e.target as Node)) {
        setIsExpanded(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsExpanded(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isExpanded]);

  const styleNames: Record<ThreeBgStyle, { label: string; icon: React.ElementType }> = {
    cyber_grid: { label: 'Sky Cyber Grid', icon: Activity },
    neural_constellation: { label: 'Sky Neural Nexus', icon: Sparkles },
    floating_prisms: { label: 'Sky Prisms', icon: Box },
    starfield_warp: { label: 'Sky Warp Stream', icon: Compass },
  };

  const CurrentIcon = styleNames[style]?.icon || Box;

  return (
    <div ref={widgetRef} className="fixed bottom-4 right-4 z-40 flex flex-col items-end select-none">
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.16 }}
            className="mb-2 bg-white/95 dark:bg-slate-900/95 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-xl p-3.5 w-64 backdrop-blur-md text-slate-900 dark:text-white space-y-3"
          >
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Box className="w-4 h-4 text-[var(--brand-primary)]" />
                <span className="text-xs font-bold tracking-tight">Canvas Atmosphere</span>
              </div>
              <button
                type="button"
                onClick={onToggleEnabled}
                className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md border transition-colors cursor-pointer ${
                  enabled
                    ? 'bg-[var(--brand-soft-bg)] border-[var(--brand-soft-border)] text-[var(--brand-primary)]'
                    : 'bg-slate-100 border-slate-200 text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400'
                }`}
              >
                {enabled ? 'On' : 'Off'}
              </button>
            </div>

            {/* Quick Presets */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block">
                Scene Style
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {(['cyber_grid', 'neural_constellation', 'floating_prisms', 'starfield_warp'] as ThreeBgStyle[]).map((s) => {
                  const Icon = styleNames[s].icon;
                  const active = style === s && enabled;
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        if (!enabled) onToggleEnabled();
                        onSelectStyle(s);
                      }}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border flex items-center gap-1.5 transition-all text-left truncate cursor-pointer ${
                        active
                          ? 'bg-[var(--brand-primary)] border-[var(--brand-primary)] text-white shadow-2xs'
                          : 'bg-slate-50 hover:bg-slate-100 border-slate-200/80 text-slate-700 dark:bg-slate-800/70 dark:hover:bg-slate-800 dark:border-slate-700 dark:text-slate-200'
                      }`}
                    >
                      <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-white' : 'text-[var(--brand-primary)]'}`} />
                      <span className="truncate">{styleNames[s].label.replace('Sky ', '')}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Deep Config Button */}
            <button
              type="button"
              onClick={() => {
                setIsExpanded(false);
                onOpenModal();
              }}
              className="w-full py-2 px-3 bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Atmosphere Settings</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compact Trigger Button */}
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        title="Canvas Atmosphere Settings"
        aria-expanded={isExpanded}
        className={`group h-9 px-3.5 rounded-xl border shadow-md flex items-center gap-2 backdrop-blur-md transition-all cursor-pointer active:scale-95 ${
          enabled
            ? 'bg-white/95 hover:bg-white border-slate-200/90 text-slate-700 dark:bg-slate-900/95 dark:hover:bg-slate-900 dark:border-slate-700 dark:text-slate-200'
            : 'bg-white/85 hover:bg-white border-slate-200 text-slate-400 dark:bg-slate-900/85 dark:border-slate-800 dark:text-slate-500'
        }`}
      >
        <CurrentIcon className={`w-3.5 h-3.5 ${enabled ? 'text-[var(--brand-primary)]' : 'text-slate-400'}`} />
        <span className="text-xs font-semibold whitespace-nowrap">
          {enabled ? styleNames[style].label.replace('Sky ', '') : '3D Off'}
        </span>
        <ChevronUp className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
      </button>
    </div>
  );
};
