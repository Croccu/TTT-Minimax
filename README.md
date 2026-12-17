# Minimax — trips-traps-trull

Reacti ja TypeScriptiga õppemäng, algseadistus Vite'i ametlikust `react-ts` mallist.
Arvuti kasutab täielikku Minimax-otsingut: võit +1, viik 0, kaotus −1, alati arvuti vaatenurgast.
Arvutit ei saa võita; mõlema täiuslik mäng lõpeb viigiga.

## Käivitamine

Vaja on Node.js-i ja npm-i (kontrollitud Node 22.14-ga). Käivita projekti juurkaustas:

```sh
npm install
npm run dev
```

Ava Vite'i näidatud aadress, tavaliselt <http://localhost:5173>.
Mängupuu ja prinditav analüüs asuvad lingil **Mängupuu ja analüüs** (`#material`).
Sealt saab materjali brauseri printimisaknas PDF-ina salvestada.

## Projekti struktuur

| Fail / kaust                                     | Vastutus                                                                   |
| ------------------------------------------------ | -------------------------------------------------------------------------- |
| `index.html`, `app/main.tsx`                     | HTML-sisenemispunkt ja Reacti käivitamine.                                 |
| `app/App.tsx`                                    | Mängu ja õppematerjali vahetamine URL-i räsi järgi.                        |
| `app/components/Game.tsx`                        | Laud, kasutaja valikud, käigukord ja arvuti käigu ajastamine.              |
| `app/game.ts`                                    | Tüübid, reeglid, lubatud käigud ja Reactist sõltumatu Minimax.             |
| `app/components/Assignment.tsx`, `StateTree.tsx` | Õppematerjal, tegeliku lähtekoodi kuvamine ning rekursiivne näidispuu.     |
| `app/tree.ts`, `scripts/benchmark.ts`            | Täieliku mängupuu loendamine ja kiiruse mõõtmine brauseris või terminalis. |
| `app/styles.css`                                 | Kujundus, mobiilivaade ja printimisstiilid.                                |
| `tests/`                                         | Vitesti mootoritestid ja React Testing Library liidesetestid.              |
| Juurkausta konfiguratsioon                       | Pakettide, Vite'i, TypeScripti, ESLinti ja Prettieri seadistus.            |

React haldab kasutajaliidest, TypeScript kontrollib tüüpe ning Minimax töötab brauseris.
Arendusserver ei otsusta käike. Tüübid ei tõesta seisu saavutatavust; mäng loob seisud lubatud käikudega.

## Kontrollimine ja ehitamine

| Käsk                                      | Tegevus                                                                                                                         |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `npm test`                                | Reeglid, skoorid, näidispuu, kõik vastase jätkud AI vastu mõlema märgiga ning liidese käigud, lähtestamine ja poole vahetamine. |
| `npm run typecheck`                       | Range TypeScripti tüübikontroll.                                                                                                |
| `npm run lint`                            | ESLint, sh kasutamata muutujad ja React Hooksi reeglid.                                                                         |
| `npm run format:check` / `npm run format` | Vorminduse kontroll / automaatne vormindamine.                                                                                  |
| `npm run benchmark`                       | Mängupuu suurus ja mõõdetud läbimiskiirus; minutikiirus on hinnang, mis sisaldab ka unikaalsete seisude kogumist.               |
| `npm run build`                           | Tüübikontroll ja avaldamisvalmis failid kausta `dist/`.                                                                         |
| `npm run preview`                         | Ehitatud `dist/` kohalik eelvaade; käivita enne `npm run build`.                                                                |

Algoritmi mõistmiseks alusta failist `app/game.ts` ja jälgi õppematerjali seisu `XOXOOX---,X`.
