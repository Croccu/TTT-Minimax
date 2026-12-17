import { useEffect, useState } from 'react';
import Game from './components/Game';
import Assignment from './components/Assignment';

/** Application shell: switch between the game and material using the URL hash. */
export default function App() {
  const [material, setMaterial] = useState(
    () => window.location.hash === '#material',
  );
  // Keep the selected view in sync with links and browser back/forward navigation.
  useEffect(() => {
    // Read the current hash whenever navigation changes it.
    const onHashChange = () =>
      setMaterial(window.location.hash === '#material');
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);
  return (
    <>
      <header className="site-header">
        <a className="brand" href="#">
          MiniMax
        </a>
        <a href={material ? '#' : '#material'}>
          {material ? 'Tagasi mängu ↗' : 'Mängupuu ja analüüs ↗'}
        </a>
      </header>
      {material ? <Assignment /> : <Game />}
      <footer>
        TRIPS-TRAPS-TRULL <span>React + TypeScript / Minimax</span>
      </footer>
    </>
  );
}
