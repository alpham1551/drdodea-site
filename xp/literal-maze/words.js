// Every sentence on the screen. Change the text between the quotes, nothing else.
// {} is filled in by the game with the nearest object, such as "piano".
export default {
  title: 'Literal maze',
  start: 'click to start',
  how: 'W A S D to walk, mouse to look, E to touch things, M for music on or off',
  // the same on a phone, and an extra line when the phone is held upright
  howTouch: 'left thumb to walk, right thumb to look, tap the red button to touch things',
  turn: 'turn the phone sideways to see more',
  music: 'music',
  // the line at the top: what to do next
  goals: {
    lamp: 'take the lamp',
    lever: 'find the lever',
    bridge: 'cross the new bridge near the {}',
    button: 'find the button',
    door: 'go through the open door near the {}',
    key: 'take the key',
    lock: 'unlock the door near the {}',
    exit: 'go to the exit',
  },
  // the line at the bottom
  press: 'press',
  take: 'take',
  pull: 'pull',
  unlock: 'unlock',
  locked: 'locked, it needs the key',
  closed: 'closed, find the button',
  nobridge: 'no bridge yet, find the lever',
  opened: 'a door opened near the {}',
  dropped: 'a bridge came loose near the {}',
  level: 'level',
  done: 'done in',
  next: 'click for level',
  again: 'click to play again',
};
