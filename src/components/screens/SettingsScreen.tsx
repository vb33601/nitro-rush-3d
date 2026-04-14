import { motion } from 'framer-motion'
import { ChevronLeft, Volume2, VolumeX, Smartphone, Save, Trash2 } from 'lucide-react'
import { useState } from 'react'

import { useGameStore } from '../../stores/gameStore'

export function SettingsScreen() {
  const { setScreen } = useGameStore()
  const [settings, setSettings] = useState({
    sound: true,
    music: true,
    vibration: true,
    graphics: 'high',
    steeringSensitivity: 50,
  })

  const handleReset = () => {
    if (confirm('Reset all game progress? This cannot be undone.')) {
      localStorage.clear()
      window.location.reload()
    }
  }

  return (
    <div className="w-full h-full flex flex-col p-6 safe-area-top safe-area-bottom">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={() => setScreen('menu')}
          className="p-2 hover:bg-white/10 rounded-lg transition-colors"
        >
          <ChevronLeft className="w-8 h-8" />
        </button>
        <h1 className="text-3xl font-black racing-font">SETTINGS</h1>
      </div>

      {/* Settings */}
      <div className="flex-1 overflow-y-auto max-w-2xl mx-auto w-full space-y-6">
        {/* Audio Section */}
        <section>
          <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">
            Audio
          </h2>
          <div className="space-y-3">
            <SettingRow
              icon={settings.sound ? Volume2 : VolumeX}
              label="Sound Effects"
              value={settings.sound}
              onToggle={() => setSettings(s => ({ ...s, sound: !s.sound }))}
            />
            <SettingRow
              icon={settings.music ? Volume2 : VolumeX}
              label="Music"
              value={settings.music}
              onToggle={() => setSettings(s => ({ ...s, music: !s.music }))}
            />
          </div>
        </section>

        {/* Controls Section */}
        <section>
          <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">
            Controls
          </h2>
          <div className="space-y-3">
            <SettingRow
              icon={Smartphone}
              label="Vibration"
              value={settings.vibration}
              onToggle={() => setSettings(s => ({ ...s, vibration: !s.vibration }))}
            />
            
            {/* Sensitivity slider */}
            <div className="panel-glass p-4 rounded-xl">
              <div className="flex justify-between mb-2">
                <span className="text-gray-400">Steering Sensitivity</span>
                <span className="font-bold">{settings.steeringSensitivity}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                value={settings.steeringSensitivity}
                onChange={(e) => setSettings(s => ({ ...s, steeringSensitivity: parseInt(e.target.value) }))}
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>
        </section>

        {/* Graphics Section */}
        <section>
          <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">
            Graphics
          </h2>
          <div className="grid grid-cols-3 gap-3">
            {['low', 'medium', 'high'].map((quality) => (
              <button
                key={quality}
                onClick={() => setSettings(s => ({ ...s, graphics: quality }))}
                className={`p-4 rounded-xl font-bold uppercase text-sm transition-all ${
                  settings.graphics === quality
                    ? 'bg-racing-accent'
                    : 'bg-white/5 hover:bg-white/10'
                }`}
              >
                {quality}
              </button>
            ))}
          </div>
        </section>

        {/* Data Section */}
        <section>
          <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">
            Data
          </h2>
          <div className="space-y-3">
            <button
              onClick={() => {}}
              className="w-full panel-glass p-4 rounded-xl flex items-center justify-between hover:bg-white/5 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Save className="w-5 h-5 text-racing-accent" />
                <span>Export Save Data</span>
              </div>
              <span className="text-xs text-gray-500">Copy to clipboard</span>
            </button>

            <button
              onClick={handleReset}
              className="w-full panel-glass p-4 rounded-xl flex items-center justify-between text-red-500 hover:bg-red-500/10 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Trash2 className="w-5 h-5" />
                <span>Reset All Progress</span>
              </div>
              <span className="text-xs opacity-50">Cannot be undone</span>
            </button>
          </div>
        </section>

        {/* Version */}
        <div className="text-center text-gray-600 text-sm pt-8">
          <p>Nitro Rush 3D v1.0.0</p>
          <p className="mt-1">Built with Three.js + React</p>
        </div>
      </div>
    </div>
  )
}

function SettingRow({ icon: Icon, label, value, onToggle }: {
  icon: typeof Volume2
  label: string
  value: boolean
  onToggle: () => void
}) {
  return (
    <div className="panel-glass p-4 rounded-xl flex items-center justify-between">
      <div className="flex items-center gap-3">
        <Icon className={`w-5 h-5 ${value ? 'text-racing-accent' : 'text-gray-500'}`} />
        <span>{label}</span>
      </div>
      <button
        onClick={onToggle}
        className={`w-14 h-8 rounded-full p-1 transition-colors ${
          value ? 'bg-racing-accent' : 'bg-gray-700'
        }`}
      >
        <motion.div
          animate={{ x: value ? 24 : 4 }}
          className="w-6 h-6 rounded-full bg-white"
        />
      </button>
    </div>
  )
}
