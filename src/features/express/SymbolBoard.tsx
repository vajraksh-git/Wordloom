import type { KeyboardEvent } from 'react'
import type { Word } from '@/domain/contracts'
import { board, essentials } from '@/domain/vocabulary'


export const colors = {
  agency: 'bg-clay',
  action: 'bg-sage',
  noun: 'bg-ochre',
  spatial: 'bg-sky',
  grammar: 'bg-lavender',
}

function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
  const grid = event.currentTarget
  const tiles = Array.from(grid.querySelectorAll('button'))
  const index = tiles.findIndex(tile => tile === event.target)
  if (index < 0) return
  const columns = getComputedStyle(grid).gridTemplateColumns.split(' ').length
  const offsets: Record<string, number> = {
    ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns,
    Home: -index, End: tiles.length - 1 - index,
  }
  const offset = offsets[event.key]
  if (offset === undefined) return
  event.preventDefault()
  tiles[index + offset]?.focus()
}

interface BoardProps { choose: (text: string) => void, demo: boolean }

function Tiles({ words, label, choose, demo }: BoardProps & { words: readonly Word[], label: string }) {
  return (
    <div role="group" aria-label={label} onKeyDown={moveFocus}
      className="grid select-none grid-cols-3 gap-2 p-1 sm:grid-cols-6 sm:gap-3 lg:col-start-1 lg:gap-2">
      {words.map(word => (
        <button key={word.id} type="button"
          className={'flex min-h-(--tile-size) min-w-(--tile-size) flex-col items-center justify-center gap-1 rounded-control border border-line px-2 py-1 font-semibold lg:gap-0 lg:py-0 shadow-raised transition-colors duration-(--tap-duration) hover:border-primary active:bg-surface ' + colors[word.category] +
            (demo && word.id === 'cat' ? ' outline-4 outline-primary' : '')}
          onClick={event => {
            if (event.detail <= 1) choose(word.label)
          }}
          onKeyDown={event => {
            if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault()
          }}>
          <img src={word.symbolPath} alt="" className="size-10 object-contain sm:size-12" />
          {word.label}
        </button>
      ))}
    </div>
  )
}

export function SymbolBoard(props: BoardProps) {
  return (
    <>
      <Tiles {...props} words={essentials} label="Essential words" />
      <div className="min-h-0 lg:col-start-1 max-lg:max-h-[min(45dvh,23rem)] overflow-y-auto overscroll-contain">
        <Tiles {...props} words={board} label="Communication words" />
      </div>
    </>
  )
}
