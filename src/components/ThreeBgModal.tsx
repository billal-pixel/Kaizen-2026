import React from 'react';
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
  if (!isOpen) return null;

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
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-slate-900/60 dark:bg-black/75 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 16 }}
          transition={{ duration: 0.2 }}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden text-slate-900 dark:text-slate-100 flex flex-col max-h-[90vh]"
        >
          {/* Modal Header */}
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950/60">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-600 dark:bg-sky-500/15 dark:border-sky-400/30 dark:text-sky-300">
                <Box className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-black text-slate-900 dark:text-white tracking-tight">3D Canvas Atmosphere</h2>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-sky-50 border border-sky-200 text-sky-700 dark:bg-sky-950 dark:border-sky-400/40 dark:text-sky-300 font-bold uppercase">
                    WebGL 3D
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Real-time 3D backdrop calibrated to your active light or dark theme palette.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 dark:hover:text-white dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Content */}
          <div className="p-6 space-y-6 overflow-y-auto">
            
            {/* Master Toggle Banner */}
            <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 rounded-xl">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${enabled ? 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300' : 'bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400'}`}>
                  {enabled ? <Eye className="w-4 h-4 stroke-[2.2]" /> : <EyeOff className="w-4 h-4" />}
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <span>3D Canvas Background</span>
                    <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${enabled ? 'bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-emerald-950/80 dark:border-emerald-700/60 dark:text-emerald-300' : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'}`}>
                      {enabled ? 'ACTIVE' : 'DISABLED'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {enabled ? 'Rendering full-viewport 3D environment in real-time.' : 'Paused to conserve device resources.'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onToggleEnabled}
                className={`px-4 py-2 rounded-xl text-xs font-black tracking-wide transition-all cursor-pointer ${
                  enabled
                    ? 'bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 dark:bg-rose-500/20 dark:hover:bg-rose-500/30 dark:border-rose-500/40 dark:text-rose-300'
                    : 'bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white shadow-xs'
                }`}
              >
                {enabled ? 'Turn Off' : 'Enable 3D'}
              </button>
            </div>

            {/* 3D Scene Presets Grid */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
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
                      className={`relative p-4 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between min-h-[110px] group ${
                        !enabled
                          ? 'opacity-40 cursor-not-allowed bg-slate-100 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800'
                          : isSelected
                          ? 'bg-sky-50/70 dark:bg-sky-950/40 border-sky-500 dark:border-sky-400 shadow-sm ring-2 ring-sky-500/20'
                          : 'bg-slate-50/70 hover:bg-slate-100/80 dark:bg-slate-800/40 dark:hover:bg-slate-800/80 border-slate-200 dark:border-slate-700/80 hover:border-slate-300 dark:hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div className={`p-2 rounded-lg border ${item.color}`}>
                            <Icon className="w-4 h-4 stroke-[2.2]" />
                          </div>
                          <div>
                            <h4 className="text-xs font-black text-slate-900 dark:text-white group-hover:text-sky-700 dark:group-hover:text-sky-300 transition-colors">
                              {item.title}
                            </h4>
                            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                              {item.subtitle}
                            </span>
                          </div>
                        </div>

                        {isSelected ? (
                          <CheckCircle2 className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                        ) : (
                          <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-slate-200/80 text-slate-600 border border-slate-300/60 dark:bg-slate-900/80 dark:text-slate-400 dark:border-slate-700">
                            {item.badge}
                          </span>
                        )}
                      </div>

                      <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-2 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Fine Tuning Controls */}
            <div className={`space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800 ${!enabled ? 'opacity-40 pointer-events-none' : ''}`}>
              <div className="text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                <span>Motion &amp; Intensity Controls</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Intensity Setting */}
                <div className="p-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 rounded-xl space-y-2">
                  <div className="text-[11px] font-bold text-slate-700 dark:text-slate-200 flex items-center justify-between">
                    <span>Opacity Intensity</span>
                    <span className="text-sky-600 dark:text-sky-400 capitalize">{intensity}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {(['subtle', 'balanced', 'vivid'] as ThreeBgIntensity[]).map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => onSelectIntensity(val)}
                        className={`py-1.5 text-[10px] font-black uppercase rounded-lg border transition-all cursor-pointer ${
                          intensity === val
                            ? 'bg-[var(--brand-primary)] border-[var(--brand-primary)] text-white'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {val}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Animation Speed Setting */}
                <div className="p-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 rounded-xl space-y-2">
                  <div className="text-[11px] font-bold text-slate-700 dark:text-slate-200 flex items-center justify-between">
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
                        className={`py-1.5 text-[10px] font-black font-mono rounded-lg border transition-all cursor-pointer ${
                          speed === item.val
                            ? 'bg-[var(--brand-primary)] border-[var(--brand-primary)] text-white'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mouse Parallax Tilt Setting */}
                <div className="p-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 rounded-xl flex flex-col justify-between">
                  <div className="text-[11px] font-bold text-slate-700 dark:text-slate-200 flex items-center justify-between">
                    <span className="flex items-center gap-1">
                      <MousePointer className="w-3 h-3 text-sky-600 dark:text-sky-400" />
                      <span>Mouse Tilt</span>
                    </span>
                    <span className={`text-[10px] font-bold uppercase ${interactive ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`}>
                      {interactive ? 'Active' : 'Static'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={onToggleInteractive}
                    className={`mt-2 py-1.5 px-2 text-[10px] font-black uppercase rounded-lg border transition-all cursor-pointer ${
                      interactive
                        ? 'bg-sky-50 border-sky-200 text-sky-700 hover:bg-sky-100 dark:bg-sky-500/20 dark:border-sky-400/50 dark:text-sky-300'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {interactive ? 'Tilt On (Interactive)' : 'Tilt Off (Static)'}
                  </button>
                </div>
              </div>
            </div>

          </div>

          {/* Modal Footer */}
          <div className="px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex items-center justify-between">
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Three.js WebGL Engine · Synced with Active Theme
            </span>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-black text-xs shadow-xs transition-all active:scale-95 cursor-pointer"
            >
              Done &amp; Save View
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
