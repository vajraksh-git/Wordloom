import type { Scene } from '@/domain/learning/curriculum'
import { vocabulary } from '@/domain/vocabulary'

export function SymbolImage({ word, className, opacity, facingRight }: {
  word: string, className: string, opacity?: number, facingRight?: boolean
}) {
  return <img draggable={false} alt="" src={vocabulary.find(entry => entry.id === word)?.symbolPath}
    className={className + ' object-contain'}
    style={{ opacity, transform: facingRight && word === 'dog' ? 'scaleX(-1)' : undefined }} />
}

const positions: Record<string, string> = {
  under: 'left-[39%] top-[61%]',
  on: 'left-[39%] top-[16%]',
  above: 'left-[39%] top-[0%]',
  beside: 'left-[76%] top-[61%]',
}

export function Illustration({ scene }: { scene: Scene }) {
  switch (scene.kind) {
    case 'word':
      return <SymbolImage word={scene.word} className="size-[82%]" />
    case 'quantity':
      return (
        <span className="flex size-full flex-wrap items-center justify-center">
          {Array.from({ length: scene.count }, (_, index) => (
            <SymbolImage key={index} word={scene.word} className="h-1/2 w-[42%]" />
          ))}
        </span>
      )
    case 'relation':
      return (
        <span className="relative aspect-[3/2] h-full max-w-full">
          <SymbolImage word={scene.landmark} className="absolute left-[18%] top-[31%] h-[66%] w-[64%]" />
          <SymbolImage word={scene.object} className={'absolute h-[28%] w-[22%] ' + positions[scene.relation]} />
        </span>
      )
    case 'follow':
      return (
        <span className="flex size-full items-center justify-center gap-1 px-2">
          <span className="grid w-1/2 justify-items-center gap-1">
            <SymbolImage word={scene.follower} className="h-16 w-full sm:h-24" facingRight />
            <span className="text-base font-semibold">Behind</span>
          </span>
          <span className="grid w-1/2 justify-items-center gap-1">
            <SymbolImage word={scene.leader} className="h-16 w-full sm:h-24" facingRight />
            <span className="text-base font-semibold">In front</span>
          </span>
        </span>
      )
  }
}

export function SceneFrame({ scene }: { scene: Scene }) {
  return (
    <span aria-hidden="true" className="flex h-28 w-full items-center justify-center rounded-control bg-sky sm:h-36">
      <Illustration scene={scene} />
    </span>
  )
}
