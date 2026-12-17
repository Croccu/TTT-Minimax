// Component tests exercise gameplay, timer cancellation and the printable material.
import { StrictMode } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import Game from '../app/components/Game';
import Assignment from '../app/components/Assignment';
import App from '../app/App';

// Control AI/benchmark delays without waiting for real time to pass.
beforeEach(() => vi.useFakeTimers());
// Restore the clock and navigation state so each test starts independently.
afterEach(() => {
  vi.useRealTimers();
  window.location.hash = '';
});
// Run scheduled work inside act so React flushes the resulting screen updates.
const advance = () =>
  act(() => {
    vi.advanceTimersByTime(150);
  });

it('plays a human move and exactly one computer response in StrictMode', () => {
  render(
    <StrictMode>
      <Game />
    </StrictMode>,
  );
  expect(screen.getAllByRole('button', { name: /^Ruut/ })).toHaveLength(9);
  fireEvent.click(screen.getByRole('button', { name: 'Ruut 1: tühi' }));
  expect(screen.getByRole('status')).toHaveTextContent('Arvuti mõtleb');
  expect(screen.getByRole('button', { name: 'Ruut 2: tühi' })).toBeDisabled();
  advance();
  expect(screen.getByRole('status')).toHaveTextContent('Sinu kord — X');
  expect(screen.getAllByRole('button', { name: /^Ruut \d: O/ })).toHaveLength(
    1,
  );
  expect(screen.getAllByRole('button', { name: /^Ruut \d: X/ })).toHaveLength(
    1,
  );
});

it('resets during an AI turn without applying a stale move', () => {
  render(<Game />);
  fireEvent.click(screen.getByRole('button', { name: 'Ruut 1: tühi' }));
  fireEvent.click(screen.getByRole('button', { name: /Uus mäng/ }));
  advance();
  expect(
    screen.getAllByRole('button', { name: /^Ruut \d: tühi/ }),
  ).toHaveLength(9);
});

it('allows O selection and cancels pending turns when switching back to X', () => {
  render(
    <StrictMode>
      <Game />
    </StrictMode>,
  );
  fireEvent.change(screen.getByLabelText('Sinu märk'), {
    target: { value: 'O' },
  });
  advance();
  expect(screen.getByRole('status')).toHaveTextContent('Sinu kord — O');
  expect(screen.getByRole('button', { name: 'Ruut 1: X' })).toBeDisabled();
  fireEvent.click(screen.getByRole('button', { name: /Uus mäng/ }));
  fireEvent.change(screen.getByLabelText('Sinu märk'), {
    target: { value: 'X' },
  });
  advance();
  expect(
    screen.getAllByRole('button', { name: /^Ruut \d: tühi/ }),
  ).toHaveLength(9);
});

it('shows and hides move scores from the AI perspective', () => {
  render(<Game />);
  fireEvent.click(screen.getByRole('checkbox'));
  expect(screen.getAllByRole('button', { name: /hinnang 0/ })).toHaveLength(9);
  fireEvent.click(screen.getByRole('checkbox'));
  expect(
    screen.queryByRole('button', { name: /hinnang/ }),
  ).not.toBeInTheDocument();
});

it('renders the actual TS source, the full example tree, benchmark and print button', () => {
  const print = vi.spyOn(window, 'print').mockImplementation(() => {});
  render(<Assignment />);
  const source = screen.getByText(/export function minimax/);
  expect(source).toBeInTheDocument();
  expect(source).toHaveTextContent('return bestScore;');
  expect(source).not.toHaveTextContent('Score each legal move');
  expect(
    screen.queryByRole('heading', {
      name: /Käivitamine ja projekti struktuur/,
    }),
  ).not.toBeInTheDocument();
  expect(
    screen
      .getByLabelText('Täielik lõppmängu puu')
      .querySelectorAll('.tree-node'),
  ).toHaveLength(11);
  fireEvent.click(screen.getByRole('button', { name: /Prindi/ }));
  expect(print).toHaveBeenCalledOnce();
  fireEvent.click(screen.getByRole('button', { name: /Mõõda/ }));
  advance();
  expect(screen.getByText(/Sõlmi koos juurega:/)).toHaveTextContent(
    /549\s?946/,
  );
});

it('opens teaching material through hash navigation', () => {
  render(<App />);
  act(() => {
    window.location.hash = '#material';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
  expect(
    screen.getByRole('heading', { name: /mänguseisude puu/ }),
  ).toBeInTheDocument();
  act(() => {
    window.location.hash = '';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
  expect(screen.getByRole('status')).toHaveTextContent('Sinu kord — X');
});
