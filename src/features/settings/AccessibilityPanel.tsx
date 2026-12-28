import { Checkbox } from '@/shared/ui/Control'
import { useLearnerStore } from '@/state/learnerStore'

export function AccessibilityPanel() {
  const { preferences, setPreference } = useLearnerStore()
  return (
    <fieldset className="settings-sheet grid max-w-xl gap-2">
      <legend className="mb-4"><h1 className="text-3xl font-semibold">Accessibility</h1></legend>
      <Checkbox label="Guided learning" checked={preferences.guided}
        onChange={enabled => setPreference('guided', enabled)} />
      <label className="flex flex-wrap items-center gap-3">Word model speed
        <select className="min-h-(--target-size) rounded-control border border-muted bg-surface p-2"
          value={preferences.speed} onChange={event => {
            const speed = event.target.value
            if (speed === 'Slow' || speed === 'Normal' || speed === 'Direct') setPreference('speed', speed)
          }}>
          <option>Slow</option><option>Normal</option><option>Direct</option>
        </select>
      </label>
      <Checkbox label="Show pictures" checked={preferences.showPictures}
        onChange={show => setPreference('showPictures', show)} />
      <Checkbox label="High contrast" checked={preferences.highContrast}
        onChange={enabled => setPreference('highContrast', enabled)} />
      <Checkbox label="Larger text" checked={preferences.largeText}
        onChange={enabled => setPreference('largeText', enabled)} />
      <Checkbox label="Reduce motion" checked={preferences.reducedMotion}
        onChange={enabled => setPreference('reducedMotion', enabled)} />
    </fieldset>
  )
}
