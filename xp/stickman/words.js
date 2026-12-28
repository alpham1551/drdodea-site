// Every word of the stickman game. Change only what sits between the backticks ` `.
const WORDS = {
  tab: `Stickman`,
  // The Paint window at the start. draw = bottom line while drawing, hint = after 7 seconds without drawing, erase = once he is alive
  paint: { title: `untitled - Paint`, menu: `File   Edit   View   Image   Help`, draw: `1. Draw a stickman`, hint: `Press, hold, and move over the dots`, erase: `2. Now delete him`, skip: `Skip` },
  refuse: `No.`,
  // The instructions, on the first screen. One line per step
  brief: { title: `How to play`, text: `Draw a stickman. Then delete him.`, sub: `1. Draw him: follow the dots.
2. Delete him: first with the eraser, then with every app on the desktop. Click them, open them, throw them.
3. He learns: each time you repeat an attack, it hurts him less. The blue bars at the bottom show what still works.
4. He fights back. If he grabs your cursor, shake it.`, go: `Start` },
  shake: `SHAKE!`,
  apps: { paint: `Paint`, mines: `Minesweeper`, bin: `Recycle Bin`, notepad: `Notepad`, calc: `Calculator`, cards: `Solitaire`, music: `Music`, camera: `Camera`, popups: `Browser`, ad: `Ad` },
  // Words you can pull out of Notepad and drop on him (up to 9 letters)
  heavy: [`MONDAY`, `TAXES`, `DEADLINE`, `HOMEWORK`, `GRAVITY`],
  // Pop-up windows of the browser (up to 12 letters)
  ads: [`YOU WON!`, `FREE!!!`, `CLICK ME`, `HOT DEALS`, `UPDATE NOW`],
  // Shown for 3 seconds when he lands on the real desktop
  last: `He is on the real desktop now. New icons, new attacks!`,
  him: `Stickman`,
  win:  { title: `Task Manager`, text: `Stickman is not responding.`, sub: `{t} seconds`, end: `End task`, live: `Let him live` },
  gone: { title: `Task Manager`, text: `Task ended.`, sub: `It is very quiet now.`, again: `Draw another` },
  lose: { title: `Error`, text: `Your cursor has stopped working.`, sub: `He had {n}% left`, again: `Again` },
  again: `Fight again`,
};
