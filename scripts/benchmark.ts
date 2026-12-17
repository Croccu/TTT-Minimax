import { measureTree } from '../app/tree.ts';

// Terminal entry point: print tree counts, elapsed time and extrapolated throughput.
console.log(JSON.stringify(measureTree(), null, 2));
console.log(
  'Minutikiirus on hinnang. Mõõtmine sisaldab ka unikaalsete seisude kogumist.',
);
