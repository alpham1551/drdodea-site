// Every icon is drawn here, 32 x 32. A new experience needs one line with its folder name; without it the picture icon is used.
const S=(x,b=32)=>`<svg viewBox="0 0 ${b} ${b}" shape-rendering="crispEdges" aria-hidden="true">${x}</svg>`,K='stroke="#000" stroke-width="1"';
const I={
 folder:S(`<path d="M2.5 8.5l2-2h8l2 2h14v18h-26z" fill="#ffd75e" ${K}/><path d="M4 10h24v1H4zM4 10h1v15H4z" fill="#fff6c8"/><path d="M4 25h24V11h-1v13H4z" fill="#b08a1c"/>`),
 doc:S(`<path d="M6.5 4.5h19v25h-19z" fill="#fff" ${K}/><path d="M6 3h20v5H6z" fill="#2a7fd0"/><path d="M8 2h1v4H8zM11 2h1v4h-1zM14 2h1v4h-1zM17 2h1v4h-1zM20 2h1v4h-1zM23 2h1v4h-1z" fill="#000"/><path d="M9 12h14v1H9zM9 15h14v1H9zM9 18h11v1H9zM9 21h14v1H9zM9 24h8v1H9z" fill="#000080"/>`),
 pic:S(`<path d="M5.5 2.5h21v27h-21z" fill="#fff" ${K}/><path d="M8 5h16v14H8z" fill="#29a3d6"/><path d="M8 19v-4l5-5 5 6 3-3 3 4v2z" fill="#1c7a33"/><path d="M19 7h3v3h-3z" fill="#ffe14a"/><path d="M8 22h16v1H8zM8 25h11v1H8z" fill="#808080"/>`),
 ad:S(`<path d="M1 1h30v30H1z" fill="#000"/><path d="M24 1h7v7h-7z" fill="#ffd400"/><path d="M4 25l4-15h4l4 15h-3l-1-4H8l-1 4zM9 18h2l-1-4z" fill="#fff"/><path fill-rule="evenodd" d="M18 10h5q5 1 5 7t-5 8h-5zM21 13v9h2q2-1 2-5t-2-4z" fill="#fff"/>`),
 run:S(`<path d="M2 2h28v28H2z" fill="#b5452a" ${K}/><path d="M9 2l-6 28M16 2v28M23 2l6 28" stroke="#fff"/><path d="M14 6h4v4h-4zM12 11h7v7h-7zM8 12h4v2H8zM19 14h5v2h-5zM12 18h3v7h-3zM17 18h3v4h4v2h-7z" fill="#000"/>`),
 ballet:S(`<path d="M2 2h28v28H2z" fill="#f8f4ec" ${K}/><path d="M15 5h3v4h-3zM15 9h2v6h-2zM8 5l7 6M24 5l-7 6" stroke="#000" fill="#000"/><path d="M7 17l6-3h6l6 3-4 2H11z" fill="#f0a3b0" ${K}/><path d="M16 19v10M17 19l6 5" stroke="#000" stroke-width="2"/>`),
 samurai:S(`<path d="M2 2h28v28H2z" fill="#ee7a3a" ${K}/><circle cx="16" cy="18" r="9" fill="#fff0c4"/><path d="M4 21q8-5 12-14 4 9 12 14-12-4-24 0z" fill="#0b0b0d"/>`),
 blink:S(`<path d="M2 2h28v28H2z" fill="#33244f" ${K}/><path d="M4 16q12-13 24 0-12 13-24 0z" fill="#fff" ${K}/><circle cx="16" cy="16" r="5" fill="#d9534f"/><path d="M14 14h4v4h-4z" fill="#000"/>`),
 fit:S(`<path d="M2 2h28v28H2z" fill="#d8d4cc" ${K}/><path d="M14 4h4v5h-4zM10 10h12v3h2v9h-2v-6h-1v5h-1v8h-3v-7h-2v7h-3v-8h-1v-5h-1v6H8v-9h2z" fill="#8a5a44"/><path d="M4 17h4M24 17h4" stroke="#000"/><path d="M6 15v5M26 15v5" stroke="#000"/>`),
 leaf:S(`<path d="M2 2h28v28H2z" fill="#bfe3ef" ${K}/><path d="M7 25Q4 9 25 6q1 20-14 18z" fill="#3f9b3c" ${K}/><path d="M6 27L21 10M12 20v-6M15 17h6" stroke="#0e4a18" fill="none"/>`),
 'multiverse-fight':S(`<path d="M2 2h28v28H2z" fill="#fff" ${K}/><path d="M3 3h12L11 29H3z" fill="#f4e6b8"/><path d="M17 3h12v26H13z" fill="#1b1f4a"/><path d="M15 3h2L13 29h-2z" fill="#000"/><path d="M7 25L23 8" stroke="#1b5cff" stroke-width="3"/><path d="M25 25L9 8" stroke="#e5281e" stroke-width="3"/><path d="M6 20l6 6M26 20l-6 6" stroke="#000" stroke-width="2"/><path d="M15 11h2v4h4v2h-4v4h-2v-4h-4v-2h4z" fill="#ffe14a"/>`),
 x:S('<path d="M2 1h2l2 2 2-2h2v1L8 4v1l2 2v1H8L6 6 4 8H2V7l2-2V4L2 2z" fill="#000"/>',12),
 mx:S('<path d="M1 0h10v10H1zM2 2v7h8V2z" fill="#000" fill-rule="evenodd"/>',12),mn:S('<path d="M2 8h6v2H2z" fill="#000"/>',12)};
