import type { Word } from './contracts'

function word(id: string, category: Word['category'], symbol = id, label = id): Word {
  return { id, label, category, symbolPath: '/symbols/' + symbol + '.svg' }
}

// Board order is fixed. Learning data never determines the contents or position of a tile.
export const essentials = [
  word('help', 'agency', 'help_,_to'),
  word('stop', 'agency'),
  word('break', 'agency', 'break_time_1'),
  word('yes', 'agency', 'correct'),
  word('no', 'agency', 'mistake_no_wrong'),
  word('more', 'agency'),
] as const

export const board = [
  word('i', 'grammar', 'I', 'I'),
  word('want', 'action', 'want_,_to'),
  word('water', 'noun'),
  word('food', 'noun'),
  word('toilet', 'noun'),
  word('home', 'noun', 'house'),
  word('eat', 'action', 'eat_,_to'),
  word('drink', 'action', 'drink_,_to'),
  word('go', 'action', 'go_,_to'),
  word('play', 'action', 'play_,_to'),
  word('read', 'action', 'read_book_,_to'),
  word('rest', 'action', 'rest_,_to'),
  word('happy', 'agency', 'happy_man'),
  word('sad', 'agency', 'sad_man'),
  word('hungry', 'agency'),
  word('thirsty', 'agency'),
  word('quiet', 'agency'),
  word('finished', 'agency', 'finish'),
  word('hello', 'agency'),
  word('wait', 'action', 'wait_,_to'),
  word('music', 'noun'),
  word('outside', 'spatial'),
  word('apple', 'noun'),
  word('ball', 'noun'),
  word('cat', 'noun'),
  word('dog', 'noun'),
  word('bird', 'noun'),
  word('fish', 'noun'),
  word('frog', 'noun'),
  word('duck', 'noun'),
] as const

export const vocabulary = [
  ...essentials, ...board,
  word('jump', 'action', 'jump_,_to'),
  word('swim', 'action', 'swim_,_to'),
  word('walk', 'action', 'walk_,_to'),
  word('child', 'noun'),
  word('table', 'noun'),
  word('under', 'spatial', 'under_1'),
  word('on', 'spatial'),
  word('above', 'spatial'),
  word('beside', 'spatial', 'beside_next_to'),
] as const
