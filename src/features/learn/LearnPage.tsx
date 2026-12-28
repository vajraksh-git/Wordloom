import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, BookOpen, Layers3, PencilLine, Shapes } from 'lucide-react'
import { stories } from '@/domain/learning/stories'
import { recommend } from '@/domain/learning/instruction'
import { useLearnerStore } from '@/state/learnerStore'
import { ActionLink } from '@/shared/ui/Control'
import { Illustration } from './StoryStudio'

export function LearnPage() {
  const [params, setParams] = useSearchParams()
  const topic = stories.find(story => story.id === params.get('topic'))
  const { instruction, learning, preferences } = useLearnerStore()
  const next = recommend(instruction, learning.events)
  const paths = [
    { to: '/learn/letters', label: 'Explore letters', detail: 'Letter & Sound Lab', icon: Shapes },
    { to: '/learn/words', label: 'Build words', detail: 'Word Builder', icon: Layers3 },
    { to: '/learn/grammar', label: 'Explore sentences', detail: 'Grammar Workshop', icon: PencilLine },
    { to: '/learn/check', label: 'Check reading', detail: 'Reading Lab', icon: BookOpen },
  ]
  return (
    <section className="mx-auto grid w-full max-w-3xl gap-5">
      <div className="grid gap-3 rounded-panel bg-sage p-5 sm:p-6">
        <p className="font-semibold">Suggested next step</p>
        <h2 className="font-serif text-4xl">{next.label}</h2>
        <div><ActionLink to={next.to}>Start activity <ArrowRight size={20} aria-hidden /></ActionLink></div>
        {!preferences.guided && <details>
          <summary className="min-h-(--target-size) cursor-pointer py-2">Why this activity?</summary>
          <p>{next.why}</p>
        </details>}
      </div>
      <details open={!!topic}>
        <summary className="min-h-(--target-size) cursor-pointer py-2 text-xl font-semibold">Choose an activity</summary>
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="grid content-start gap-3">
            <h2 className="text-xl font-semibold">Read a story</h2>
            <div className="grid grid-cols-2 gap-3" role="group" aria-label="Story topic">
              {stories.map(story => (
                <button key={story.id} aria-label={story.topic} aria-pressed={story === topic}
                  className="grid gap-2 rounded-panel border border-line bg-surface p-2 font-semibold hover:bg-sage aria-pressed:border-primary aria-pressed:bg-sage"
                  onClick={() => setParams(story === topic ? {} : { topic: story.id })}>
                  <span aria-hidden><Illustration scene={story.scenes[0]!} /></span>
                  <span>{story.topic}{story === topic && ' · Selected'}</span>
                </button>
              ))}
            </div>
            {topic && <ActionLink to={'/learn/story/' + topic.id}>{topic.title} <ArrowRight size={20} aria-hidden /></ActionLink>}
          </div>
          <div className="grid gap-3">
            {paths.map(({ to, label, detail, icon: Icon }) => (
              <Link key={to} to={to} className="flex min-h-(--tile-size) items-center gap-3 border-b border-line py-3 hover:bg-sage">
                <span className="grid size-12 shrink-0 place-items-center rounded-control bg-lavender"><Icon aria-hidden /></span>
                <span className="grid"><strong className="text-xl">{label}</strong><span className="text-muted">{detail}</span></span>
                <ArrowRight className="ml-auto shrink-0" aria-hidden />
              </Link>
            ))}
            <Link to="/learn/study" className="flex min-h-(--target-size) items-center gap-2 font-semibold underline">
              Study and practise words <ArrowRight size={18} aria-hidden />
            </Link>
          </div>
        </div>
      </details>
    </section>
  )
}
