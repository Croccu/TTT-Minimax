import { useEffect, useRef, useState } from 'react';
import gameSource from '../game.ts?raw';
import { parseBoard } from '../game';
import { measureTree } from '../tree';
import StateTree from './StateTree';

// Three remaining moves demonstrate a forced loss, draw and immediate win for X.
const exampleBoard = parseBoard('XOXOOX---');
// Extract only Minimax's top-level function body, excluding adjacent JSDoc comments.
const sourceStart = gameSource.indexOf('export function minimax(');
const sourceEnd = gameSource.indexOf('\n}', sourceStart) + 2;
const minimaxSource = gameSource.slice(sourceStart, sourceEnd).trim();

/** Printable learning material, generated example tree and on-demand benchmark. */
export default function Assignment() {
  const [result, setResult] = useState('Mõõtmist pole veel käivitatud.');
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Prevent a pending benchmark from running after the reader leaves this view.
  useEffect(
    () => () => {
      if (timer.current !== null) {
        clearTimeout(timer.current);
      }
    },
    [],
  );

  // Paint a busy message before measuring the full tree on the browser thread.
  function benchmark() {
    setBusy(true);
    setResult('Mõõtmine… brauser võib korraks hõivatud olla.');
    timer.current = setTimeout(() => {
      try {
        const stats = measureTree();
        setResult(
          [
            `Sõlmi koos juurega: ${stats.nodes.toLocaleString('et-EE')}`,
            `Uuritud käike / servi: ${stats.branches.toLocaleString('et-EE')}`,
            `Lõppharusid: ${stats.terminalNodes.toLocaleString('et-EE')}`,
            `Unikaalseid seise: ${stats.uniqueStates.toLocaleString('et-EE')}`,
            `Aeg: ${(stats.milliseconds / 1000).toFixed(3)} s`,
            `Hinnanguline käikude arv minutis: ${stats.estimatedBranchesPerMinute.toLocaleString('et-EE')}`,
            `Mõõdetud: ${new Date().toLocaleString('et-EE')}`,
          ].join('\n'),
        );
      } catch {
        setResult(
          'Mõõtmine ebaõnnestus. Proovi terminalis: npm run benchmark.',
        );
      } finally {
        setBusy(false);
      }
    }, 80);
  }

  return (
    <main className="document">
      <div className="document-actions">
        <span className="eyebrow">ÜLESANDED 2–4 / ÕPPEMATERJAL</span>
        <button className="primary" onClick={() => window.print()}>
          Prindi / salvesta PDF
        </button>
      </div>
      <h1>
        Trips-traps-trulli
        <br />
        mänguseisude puu
      </h1>
      <p>Reeglid, seisude esitus ja Minimax-otsuse analüüs.</p>
      <p className="notice">
        See käsitleb oma mängu puud, programmi ja Minimax-analüüsi. Eraldi
        nuputõstmismängu ülesande jaoks on vaja selle reegleid.
        Trips-traps-trull sobib Minimaxiga, kuid pole haruldane mäng.
      </p>

      <h2>1. Reeglid ja mänguseis</h2>
      <p>
        Kaks mängijat asetavad kordamööda 3 × 3 lauale X-i või O. X alustab.
        Kolm oma märki reas, veerus või diagonaalis võidab. Täis laud võitjata
        on viik. Võidu järel rohkem käike ei tehta.
      </p>
      <p>
        Laud on üheksa elemendiga muutmatu TypeScripti ennik <code>Board</code>.
        Iga ruut on <code>&apos;X&apos;</code>, <code>&apos;O&apos;</code> või{' '}
        <code>null</code>.<code>Player</code> on X või O, <code>Position</code>{' '}
        indeks 0–8,
        <code>Score</code> üks väärtustest −1, 0, +1. Kompaktne seis{' '}
        <code>XOXOOX---,X</code> sisaldab ka käigukorda.
      </p>
      <p>
        Stringi esimesed üheksa märki tähistavad lauda ridade kaupa vasakult
        paremale. X ja O tähistavad mängijate märke, <code>-</code> tühja
        ruutu ning koma järel olev X või O näitab, kumma mängija kord on.
        Näites <code>XOXOOX---,X</code> on alumine rida tühi ja käib X.
      </p>
      <pre>{`Ruutude numbrid     Massiivi indeksid
1 2 3              0 1 2
4 5 6              3 4 5
7 8 9              6 7 8

board = ['X', 'O', 'X', 'O', 'O', 'X', null, null, null]
player = 'X'`}</pre>
      <p>
        Tüübid kontrollivad andmete kuju, mitte kõigi mänguseisude
        saavutatavust. Mäng alustab tühjast lauast ja teeb ainult lubatud käike.
      </p>

      <h2>2. Osa algseisu mängupuust</h2>
      <p>
        Sõlm on laud koos käigukorraga, serv on üks lubatud käik. Tühjast lauast
        on üheksa esimest käiku. All on neist kolm ja esimesele kaks vastust;
        ülejäänud harud on välja jäetud.
      </p>
      <pre>{`---------,X
├── X ruutu 1 → X--------,O
│   ├── O ruutu 2 → XO-------,X
│   ├── O ruutu 3 → X-O------,X
│   └── … veel 6 vastust
├── X ruutu 2 → -X-------,O
├── X ruutu 3 → --X------,O
└── … veel 6 esimest käiku`}</pre>
      <p>
        Iga käiguga väheneb tühjade ruutude arv, mistõttu rekursioon jõuab
        lõpuni. Sama seis võib tekkida eri käigujärjekordade kaudu.
      </p>

      <h2>3. Seisuhinnang ja Minimax</h2>
      <p>
        Mäng on nullsummamäng: ühe mängija võit on teise kaotus. Võitja saab
        +1 ja kaotaja −1 punkti; viigi korral saavad mõlemad 0 punkti.
        Mängijate skooride summa on seega alati 0.
      </p>
      <p>Arvuti on MAX ja vastane MIN. Hinnang on alati arvuti vaatenurgast:</p>
      <ul>
        <li>
          <strong>+1:</strong> arvuti võit.
        </li>
        <li>
          <strong>0:</strong> viik.
        </li>
        <li>
          <strong>−1:</strong> arvuti kaotus.
        </li>
      </ul>
      <p>
        Kõiki jätke uuritakse lõpuni; poolikutele seisudele ei anta ligikaudset
        heuristilist hinnangut. MAX valib laste maksimumi, MIN miinimumi.
        Pooliku seisu +1 tähendab sundvõitu ka vastase parima kaitse korral; 0
        tähendab mõlema parimal mängul viiki.
      </p>

      <h2>4. Täielik väike näidispuu</h2>
      <p>
        Seisus <code>XOXOOX---,X</code> on arvuti X ja käigul. Mõlemal mängijal
        on kolm märki. All on kõik jätkud, genereeritud sama mootoriga kui mäng.
      </p>
      <div className="tree" aria-label="Täielik lõppmängu puu">
        <StateTree board={exampleBoard} player="X" />
      </div>
      <ul>
        <li>
          <strong>X ruutu 7:</strong> O saab ruuduga 8 veeru täis (−1). O käik
          ruutu 9 annaks viigi (0). MIN valib min(−1, 0) = −1.
        </li>
        <li>
          <strong>X ruutu 8:</strong> O käik ruutu 7 laseks X-il ruuduga 9 võita
          (+1). O käik ruutu 9 annab viigi (0). MIN valib min(+1, 0) = 0.
        </li>
        <li>
          <strong>X ruutu 9:</strong> X võidab kohe parempoolses veerus (+1).
        </li>
      </ul>
      <p>
        MAX valib max(−1, 0, +1) = +1: <strong>ruut 9 ehk indeks 8</strong>.
      </p>

      <h2>5. Muutujate jälgimine</h2>
      <p>
        Juures <code>minimax(board, &apos;X&apos;, &apos;X&apos;)</code>:
        <code>winner = null</code>, <code>maximizing = true</code>, algne{' '}
        <code>bestScore = -1</code>.
      </p>
      <table>
        <thead>
          <tr>
            <th>move</th>
            <th>nextBoard</th>
            <th>score</th>
            <th>bestScore pärast võrdlust</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>6</td>
            <td>XOXOOXX--</td>
            <td>−1</td>
            <td>−1</td>
          </tr>
          <tr>
            <td>7</td>
            <td>XOXOOX-X-</td>
            <td>0</td>
            <td>0</td>
          </tr>
          <tr>
            <td>8</td>
            <td>XOXOOX--X</td>
            <td>+1</td>
            <td>+1</td>
          </tr>
        </tbody>
      </table>
      <p>
        Esimeses harus <code>player = &apos;O&apos;</code>, kuid{' '}
        <code>aiPlayer = &apos;X&apos;</code>
        jääb samaks. Seal <code>maximizing = false</code>, algne{' '}
        <code>bestScore = 1</code>. O vastustest −1 ja 0 valitakse −1. Igal
        rekursiivsel väljakutsel on oma kohalikud muutujad.
      </p>

      <h2>6. Tegelik TypeScripti Minimax-kood</h2>
      <p>
        See väljavõte imporditakse ehitamisel otse failist{' '}
        <code>app/game.ts</code>.
      </p>
      <pre>
        <code>{minimaxSource}</code>
      </pre>
      <dl>
        <dt>
          <code>board, player, aiPlayer</code>
        </dt>
        <dd>
          Praegune laud, käigul olev mängija ja fikseeritud arvuti märk.
          Tagastustüüp on Score.
        </dd>
        <dt>
          <code>winner</code> ja esimene <code>return</code>
        </dt>
        <dd>
          Võit on baasjuht: +1 või −1. Võitu kontrollitakse enne viiki, sest ka
          viimane ruut võib võita.
        </dd>
        <dt>
          <code>isTerminal</code> ja <code>return 0</code>
        </dt>
        <dd>Kui võitjat pole ja laud on täis, on viik.</dd>
        <dt>
          <code>maximizing</code>
        </dt>
        <dd>
          Kas käib arvuti? X ei ole alati MAX; kui inimene on X, on MAX O.
        </dd>
        <dt>
          <code>bestScore</code>
        </dt>
        <dd>
          MAX alustab väikseimast võimalikust skoorist −1, MIN suurimast +1.
          Need asendavad siin −Infinity ja Infinity, sest kõik skoorid on
          kindlalt vahemikus −1 kuni +1. Null oleks vale, kui kõik MAX-i jätkud
          kaotavad.
        </dd>
        <dt>
          <code>legalMoves</code> ja tsükkel
        </dt>
        <dd>Uurib kõiki lubatud ruute kasvavas indeksijärjekorras.</dd>
        <dt>
          <code>nextBoard = makeMove(...)</code>
        </dt>
        <dd>
          Uus laud on koopia; algne laud ei muutu ja käiku pole vaja tagasi
          võtta.
        </dd>
        <dt>
          Rekursioon ja <code>score</code>
        </dt>
        <dd>
          Vahetab käigul olevat mängijat, kuid mitte arvuti identiteeti. Lapse
          hinnang tuleb tema parimast vastumängust.
        </dd>
        <dt>
          Võrdlus ja viimane <code>return</code>
        </dt>
        <dd>
          MAX hoiab suuremat, MIN väiksemat hinnangut. Lõpuks tagastatakse parim
          hinnang vanemale sõlmele.
        </dd>
      </dl>
      <h3>Ülejäänud funktsioonid</h3>
      <ul>
        <li>
          <code>createBoard</code>: tühi laud. <code>WINNING_LINES</code>:
          kaheksa võiduliini.
        </li>
        <li>
          <code>otherPlayer</code>: X ↔ O. <code>getWinner</code>: võiduliinide
          kontroll.
        </li>
        <li>
          <code>isTerminal</code>: võit või täis laud. <code>legalMoves</code>:
          vabad indeksid, lõppseisus tühi massiiv.
        </li>
        <li>
          <code>makeMove</code>: kontrollib käiku ja kopeerib laua.
        </li>
        <li>
          <code>evaluateMoves</code>: iga käik koos skooriga.
        </li>
        <li>
          <code>findBestMove</code>: suurima skooriga käik või lõppseisus null.
          Võrdsete korral jääb esimene, sest võrdlus on <code>&gt;</code>, mitte{' '}
          <code>&gt;=</code>. Seda kutsutakse arvuti käigul.
        </li>
        <li>
          <code>serializeState</code> ja <code>parseBoard</code>: teisendus
          tekstiks ja üheksa ruudu tekstist lauaks.
        </li>
      </ul>
      <p>
        Puuduvad alfa-beeta kärpimine ja vahemälu. Võrdsete tulemuste puhul ei
        eelistata kiiremat võitu.
      </p>

      <h2>7. Puu suurus ja kiirus</h2>
      <p>
        Täielikus puus on <strong>549 946 sõlme</strong> koos juurega,
        <strong> 549 945 serva</strong> ja <strong>255 168 lõppharu</strong>.
        Unikaalseid laua ja käigukorra paare on <strong>5 478</strong>; pöördeid
        ja peegeldusi ei ühendata.
      </p>
      <h3>Terminalis mõõdetud tulemus</h3>
      <p>
        Käsuga <code>npm run benchmark</code> tehtud mõõtmisel läbiti kogu puu
        ligikaudu <strong>0,243 sekundiga</strong>. Selle põhjal on
        hinnanguline kiirus <strong>135 886 656 käiku minutis</strong>.
        Need on puu servade läbimised, mitte unikaalsed seisud ega ette
        vaadatud käikude sügavus. Tühjast lauast uuritakse kõiki jätke kuni
        mängu lõpuni, maksimaalselt üheksa käiku ette.
      </p>
      <pre>{`Sõlmi koos juurega: 549 946
Uuritud käike / servi: 549 945
Lõppharusid: 255 168
Unikaalseid seise: 5 478
Aeg: 242,825167 ms
Hinnanguline käikude arv minutis: 135 886 656`}</pre>
      <p>
        See on üks terminalis tehtud mõõtmine; tulemus sõltub seadmest ja
        käituskeskkonnast. Alloleva nupuga saab teha uue mõõtmise brauseris.
      </p>
      <button
        className="primary benchmark-button"
        disabled={busy}
        onClick={benchmark}
      >
        Mõõda selle seadme kiirust
      </button>
      <pre aria-live="polite">{result}</pre>
      <p>
        Minutikiirus = servad / millisekundid × 60 000. See on ühe läbimise
        põhjal arvutatud hinnang, mitte minutipikkune test. Mõõtmine sisaldab
        unikaalsete seisude kogumist, mitte ainult Minimax-arvutust. Terminalis:{' '}
        <code>npm run benchmark</code>.
      </p>
    </main>
  );
}
