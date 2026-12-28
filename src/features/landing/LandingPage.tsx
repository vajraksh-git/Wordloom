import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, BookOpen, Layers3, MessageSquareText } from 'lucide-react'
import type { SupportLevel } from '@/domain/contracts'
import { pictureOpacity, supportLabels } from '@/domain/learning/support'
import { ActionLink } from '@/shared/ui/Control'
import { SymbolImage } from '../learning/Scene'

const experiences = [
  { to: '/express', title: 'Communication board', copy: 'Compose a message with familiar symbols or your own words.', Icon: MessageSquareText, tone: 'bg-sage' },
  { to: '/learn', title: 'Learning Studio', copy: 'Explore words, build sentences and match print to pictures.', Icon: Layers3, tone: 'bg-lavender' },
  { to: '/educator', title: 'Educator insights', copy: 'See what was practiced and which responses were independent.', Icon: BookOpen, tone: 'bg-ochre' },
]

function WordSpecimen() {
  const [level, setLevel] = useState<SupportLevel>(0)
  return (
    <figure className="specimen">
      <div className="specimen-stage">
        <svg aria-hidden="true" viewBox="0 0 560 280" preserveAspectRatio="xMidYMid slice" className="threads">
          <g fill="none" stroke="currentColor" strokeWidth="2">
            {Array.from({ length: 18 }, (_, i) => <path key={i}
              d={`M -10 ${68+i*5} C 90 ${68+i*5}, 120 ${240-i*6}, 240 ${190-i*6} S 410 ${-15+i*6}, 580 ${35+i*6}`} />)}
          </g>
        </svg>
        <div className="word-slip">
          <SymbolImage word="cat" className="size-24 transition-opacity duration-(--support-duration)" opacity={pictureOpacity[level]} />
          <span className="specimen-word" data-text-only={level === 3}>cat</span>
        </div>
      </div>
      <figcaption className="specimen-controls">
        <div className="flex items-baseline justify-between gap-2">
          <strong>Try picture support</strong>
          <span className="text-sm tabular-nums text-muted">Step {level + 1} of 4</span>
        </div>
        <div role="group" aria-label="Preview picture support" className="grid grid-cols-4 gap-1">
          {(['Full', 'Reduced', 'Minimal', 'Text'] as const).map((label, i) => (
            <button key={label} aria-label={supportLabels[i]} aria-pressed={level === i}
              onClick={() => setLevel(i as SupportLevel)}>{label}</button>
          ))}
        </div>
      </figcaption>
    </figure>
  )
}

export function LandingPage() {
  return (
    <div className="landing">
      <section className="landing-hero">
        <div>
          <h1>Every learner deserves a way into <em>written language.</em></h1>
          <p className="hero-intro">Connect familiar AAC symbols with written words. Compose a message, explore a word, or practice reading at your own pace.</p>
          <ActionLink to="/express">Open Wordloom <ArrowRight size={19} aria-hidden /></ActionLink>
        </div>
        <WordSpecimen />
      </section>
      <section aria-label="Explore Wordloom" className="experience-links">
        {experiences.map(({ to, title, copy, Icon, tone }) => (
          <Link key={to} to={to}>
            <span className={'experience-icon ' + tone}><Icon size={21} aria-hidden /></span>
            <h2>{title} <ArrowUpRight size={18} aria-hidden /></h2>
            <p>{copy}</p>
          </Link>
        ))}
      </section>
      <aside className="research-note">
        <h2>From symbols to print</h2>
        <div><p>A small AAC study explored pairing symbols, speech and print to teach individual words. Wordloom draws on that idea. Its learning effects remain untested.</p>
          <Link to="/about">Research and accessibility <ArrowRight size={16} aria-hidden /></Link>
        </div>
      </aside>
    </div>
  )
}
