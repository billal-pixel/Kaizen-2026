import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Box, 
  Sparkles, 
  Activity, 
  Compass, 
  Sliders, 
  Eye, 
  EyeOff, 
  Gauge, 
  MousePointer, 
  CheckCircle2,
  Layers
} from 'lucide-react';
import { ThreeBgStyle, ThreeBgIntensity } from './ThreeBackground';

interface ThreeBgModalProps {
  isOpen: boolean;
  onClose: () => void;
  enabled: boolean;
  onToggleEnabled: () => void;
  style: ThreeBgStyle;
  onSelectStyle: (style: ThreeBgStyle) => void;
  intensity: ThreeBgIntensity;
  onSelectIntensity: (intensity: ThreeBgIntensity) => void;
  speed: number;
  onSelectSpeed?: (speed: number) => void;
  onChangeSpeed?: (speed: number) => void;
  interactive: boolean;
  onToggleInteractive: () => void;
}

export const ThreeBgModal: React.FC<ThreeBgModalProps> = ({
  isOpen,
  onClose,
  enabled,
  onToggleEnabled,
  style,
  onSelectStyle,
  intensity,
  onSelectIntensity,
  speed,
  onSelectSpeed,
  onChangeSpeed,
  interactive,
  onToggleInteractive,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleSpeedChange = (val: number) => {
    onSelectSpeed?.(val);
    onChangeSpeed?.(val);
  };

  const stylesList: Array<{
    id: ThreeBgStyle;
    title: string;
    subtitle: string;
    description: string;
    icon: React.ElementType;
    badge: string;
    color: string;
  }> = [
    {
      id: 'cyber_grid',
      title: '3D Cyber Grid',
      subtitle: 'Undulating Wave Terrain',
      description: 'Dynamic sine-wave cybernetic terrain in luminous wireframe with drifting atmospheric crystals.',
      icon: Activity,
      badge: 'DEFAULT',
      color: 'text-sky-600 border-sky-200 bg-sky-50 dark:text-sky-300 dark:border-sky-400/40 dark:bg-sky-950/40',
    },
    {
      id: 'neural_constellation',
      title: '3D Neural Nexus',
      subtitle: 'Synaptic Nodes & Orbital Rings',
      description: 'Connected constellation nodes with real-time vector connections and tri-axial gyroscope rings.',
      icon: Sparkles,
      badge: 'TECH',
      color: 'text-indigo-600 border-indigo-200 bg-indigo-50 dark:text-sky-400 dark:border-sky-500/40 dark:bg-sky-950/40',
    },
    {
      id: 'floating_prisms',
      title: '3D Crystal Prisms',
      subtitle: 'Faceted Polyhedral Crystals',
      description: 'Reflective icosahedrons, dodecahedrons, and cubes drifting and rotating with specular light.',
      icon: Box,
      badge: 'CRYSTAL',
      color: 'text-emerald-600 border-emerald-200 bg-emerald-50 dark:text-sky-200 dark:border-sky-300/40 dark:bg-sky-950/40',
    },
    {
      id: 'starfield_warp',
      title: '3D Warp Stream',
      subtitle: 'Celestial Velocity Stream',
      description: 'High-speed particle stream through continuous 3D depth with responsive parallax steering.',
      icon: Compass,
      badge: 'WARP',
      color: 'text-cyan-600 border-cyan-200 bg-cyan-50 dark:text-cyan-300 dark:border-cyan-400/40 dark:bg-cyan-950/40',
    },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-stone-950/60 dark:bg-black/75 backdrop-blur-xs"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="3D Canvas Atmosphere Settings"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-[#131720] border border-stone-200/80 dark:border-white/[0.08] rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden text-stone-900 dark:text-slate-100 flex flex-col max-h-[90vh]"
          >
          {/* Modal Header */}
          <div className="px-6 py-4 border-b border-stone-200/80 dark:border-white/[0.08] flex items-center justify-between bg-[#FAF9F6] dark:bg-[#181D28]">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-sky-50 border border-sky-200/80 text-sky-600 dark:bg-sky-950/60 dark:border-sky-800/60 dark:text-sky-300">
                <Box className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-stone-900 dark:text-white tracking-tight">3D Canvas Atmosphere</h2>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-sky-50 border border-sky-200/80 text-sky-700 dark:bg-sky-950/60 dark:border-sky-800/60 dark:text-sky-300 font-semibold uppercase">
                    WebGL 3D
                  </span>
                </div>
                <p className="text-xs text-stone-500 dark:text-slate-400">
                  Real-time 3D backdrop calibrated to your active light or dark theme palette.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-200/60 dark:hover:text-white dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Content */}
          <div className="p-6 space-y-6 overflow-y-auto">
            
            {/* Master Toggle Banner */}
            <div className="flex items-center justify-between p-3.5 bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${enabled ? 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300' : 'bg-stone-200 text-stone-500 dark:bg-[#0F131B] dark:text-slate-400'}`}>
                  {enabled ? <Eye className="w-4 h-4 stroke-[2.2]" /> : <EyeOff className="w-4 h-4" />}
                </div>
                <div>
                  <div className="text-sm font-bold text-stone-900 dark:text-white flex items-center gap-2">
                    <span>3D Canvas Background</span>
                    <span className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded ${enabled ? 'bg-emerald-50 border border-emerald-200/80 text-emerald-700 dark:bg-emerald-950/60 dark:border-emerald-800/60 dark:text-emerald-300' : 'bg-stone-200 text-stone-600 dark:bg-[#0F131B] dark:text-slate-400'}`}>
                      {enabled ? 'ACTIVE' : 'DISABLED'}
                    </span>
                  </div>
                  <p className="text-xs text-stone-500 dark:text-slate-400">
                    {enabled ? 'Rendering full-viewport 3D environment in real-time.' : 'Paused to conserve device resources.'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onToggleEnabled}
                className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wide transition-colors cursor-pointer ${
                  enabled
                    ? 'bg-rose-50 hover:bg-rose-100 border border-rose-200/80 text-rose-700 dark:bg-rose-950/50 dark:hover:bg-rose-950/80 dark:border-rose-800/60 dark:text-rose-300'
                    : 'bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white shadow-xs'
                }`}
              >
                {enabled ? 'Turn Off' : 'Enable 3D'}
              </button>
            </div>

            {/* 3D Scene Presets Grid */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-slate-300 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                  <span>Choose 3D Scene ({stylesList.length} Presets)</span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {stylesList.map((item) => {
                  const Icon = item.icon;
                  const isSelected = style === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={!enabled}
                      onClick={() => onSelectStyle(item.id)}
                      className={`relative p-4 rounded-xl border text-left transition-colors cursor-pointer flex flex-col justify-between min-h-[110px] group ${
                        !enabled
                          ? 'opacity-40 cursor-not-allowed bg-stone-100 dark:bg-[#0F131B] border-stone-200/80 dark:border-white/[0.06]'
                          : isSelected
                          ? 'bg-[var(--brand-soft-bg)] border-[var(--brand-primary)] ring-1 ring-[var(--brand-ring)]'
                          : 'bg-[#FAF9F6] hover:bg-stone-100/70 dark:bg-[#181D28] dark:hover:bg-white/[0.04] border-stone-200/80 dark:border-white/[0.08] hover:border-stone-300 dark:hover:border-white/15'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div className={`p-2 rounded-lg border ${item.color}`}>
                            <Icon className="w-4 h-4 stroke-[2.2]" />
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-stone-900 dark:text-white group-hover:text-sky-700 dark:group-hover:text-sky-300 transition-colors">
                              {item.title}
                            </h4>
                            <span className="text-[11px] text-stone-500 dark:text-slate-400 font-medium">
                              {item.subtitle}
                            </span>
                          </div>
                        </div>

                        {isSelected ? (
                          <CheckCircle2 className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                        ) : (
                          <span className="text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded bg-stone-200/70 text-stone-600 border border-stone-300/60 dark:bg-[#0F131B] dark:text-slate-400 dark:border-white/[0.08]">
                            {item.badge}
                          </span>
                        )}
                      </div>

                      <p className="text-[11px] text-stone-600 dark:text-slate-300 mt-2 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Fine Tuning Controls */}
            <div className={`space-y-4 pt-4 border-t border-stone-200/80 dark:border-white/[0.08] ${!enabled ? 'opacity-40 pointer-events-none' : ''}`}>
              <div className="text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-slate-300 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                <span>Motion &amp; Intensity Controls</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Intensity Setting */}
                <div className="p-3 bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl space-y-2">
                  <div className="text-[11px] font-semibold text-stone-700 dark:text-slate-200 flex items-center justify-between">
                    <span>Opacity Intensity</span>
                    <span className="text-sky-600 dark:text-sky-400 capitalize">{intensity}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {(['subtle', 'balanced', 'vivid'] as ThreeBgIntensity[]).map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => onSelectIntensity(val)}
                        className={`py-1.5 text-[10px] font-semibold uppercase rounded-lg border transition-colors cursor-pointer ${
                          intensity === val
                            ? 'bg-[var(--brand-primary)] border-[var(--brand-primary)] text-white'
                            : 'bg-white dark:bg-[#0F131B] border-stone-200/80 dark:border-white/[0.08] text-stone-600 dark:text-slate-300 hover:text-stone-900 dark:hover:text-white'
                        }`}
                      >
                        {val}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Animation Speed Setting */}
                <div className="p-3 bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl space-y-2">
                  <div className="text-[11px] font-semibold text-stone-700 dark:text-slate-200 flex items-center justify-between">
                    <span className="flex items-center gap-1">
                      <Gauge className="w-3 h-3 text-sky-600 dark:text-sky-400" />
                      <span>Speed</span>
                    </span>
                    <span className="text-sky-600 dark:text-sky-400 font-mono">{speed}x</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {[
                      { val: 0.5, label: '0.5x' },
                      { val: 1.0, label: '1.0x' },
                      { val: 1.5, label: '1.5x' },
                    ].map((item) => (
                      <button
                        key={item.val}
                        type="button"
                        onClick={() => handleSpeedChange(item.val)}
                        className={`py-1.5 text-[10px] font-semibold font-mono rounded-lg border transition-colors cursor-pointer ${
                          speed === item.val
                            ? 'bg-[var(--brand-primary)] border-[var(--brand-primary)] text-white'
                            : 'bg-white dark:bg-[#0F131B] border-stone-200/80 dark:border-white/[0.08] text-stone-600 dark:text-slate-300 hover:text-stone-900 dark:hover:text-white'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mouse Parallax Tilt Setting */}
                <div className="p-3 bg-[#FAF9F6] dark:bg-[#181D28] border border-stone-200/80 dark:border-white/[0.08] rounded-xl flex flex-col justify-between">
                  <div className="text-[11px] font-semibold text-stone-700 dark:text-slate-200 flex items-center justify-between">
                    <span className="flex items-center gap-1">
                      <MousePointer className="w-3 h-3 text-sky-600 dark:text-sky-400" />
                      <span>Mouse Tilt</span>
                    </span>
                    <span className={`text-[10px] font-semibold uppercase ${interactive ? 'text-emerald-600 dark:text-emerald-400' : 'text-stone-400 dark:text-slate-500'}`}>
                      {interactive ? 'Active' : 'Static'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={onToggleInteractive}
                    className={`mt-2 py-1.5 px-2 text-[10px] font-semibold uppercase rounded-lg border transition-colors cursor-pointer ${
                      interactive
                        ? 'bg-sky-50 border-sky-200/80 text-sky-700 hover:bg-sky-100 dark:bg-sky-950/60 dark:border-sky-800/60 dark:text-sky-300'
                        : 'bg-white dark:bg-[#0F131B] border-stone-200/80 dark:border-white/[0.08] text-stone-500 dark:text-slate-400'
                    }`}
                  >
                    {interactive ? 'Tilt On (Interactive)' : 'Tilt Off (Static)'}
                  </button>
                </div>
              </div>
            </div>

          </div>

          {/* Modal Footer */}
          <div className="px-6 py-3.5 border-t border-stone-200/80 dark:border-white/[0.08] bg-[#FAF9F6] dark:bg-[#181D28] flex items-center justify-between">
            <span className="text-[11px] text-stone-500 dark:text-slate-400">
              Three.js WebGL Engine · Synced with Active Theme
            </span>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-semibold text-xs shadow-xs transition-colors cursor-pointer"
            >
              Done &amp; Save View
            </button>
          </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
