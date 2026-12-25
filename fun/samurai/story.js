// The book: ten pages in the order he walks them. The words are in story.md and are copied letter by letter.
import { book } from './layout.js';
import { defs as warDefs } from './book1.js'; // 1 the village burns, 2 the field, 3 the boat, 4 rain
import { defs as fallDefs } from './book2.js'; // 5 the horse, 6 the storm, 7 the waterfall
import { defs as peaceDefs } from './book3.js'; // 8 the shore, 9 the lamps, 10 the temple

export const pages = book([...warDefs, ...fallDefs, ...peaceDefs]);
