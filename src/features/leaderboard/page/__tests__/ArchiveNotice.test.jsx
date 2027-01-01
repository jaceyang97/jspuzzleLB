import React from 'react';
import '@testing-library/jest-dom';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import ArchiveNotice from '../ArchiveNotice';

test('the archive links to the retirement paragraph before the project story', () => {
  render(<ArchiveNotice />);
  const notice = screen.getByRole('region', { name: 'Leaderboard updates are paused indefinitely. It’s been a good ride!' });
  expect(notice).toHaveTextContent('searchable archive of results through December 2026');
  const links = within(notice).getAllByRole('link');
  expect(links.map(link => link.textContent)).toEqual(['Read the announcement', 'Learn how this site is made']);
  expect(decodeURI(links[0].href)).toBe('https://www.janestreet.com/puzzles/shadowboxing-solution/#fnref:1:~:text=we have decided to retire,the puzzle website');
  expect(links[1]).toHaveAttribute('href', 'https://x.com/jaceyang97/status/2119479003392467001');
});

describe('farewell confetti', () => {
  const originalMatchMedia = window.matchMedia;
  const layer = () => document.querySelector('[data-archive-confetti]');
  const paint = () => act(() => jest.advanceTimersByTime(32));
  const end = (target, name = 'archive-confetti-fall') => target.dispatchEvent(Object.assign(
    new Event('animationend', { bubbles: true }), { animationName: name },
  ));
  let motion;

  beforeEach(() => {
    jest.useFakeTimers();
    motion = Object.assign(new EventTarget(), { matches: false });
    window.matchMedia = () => motion;
  });

  afterEach(() => {
    jest.useRealTimers();
    window.matchMedia = originalMatchMedia;
    localStorage.clear();
  });

  test('plays once after loading even for returning solvers, waits for the last piece and allows replay', () => {
    localStorage.setItem('confettiSeen', '1');
    const board = render(<React.StrictMode><ArchiveNotice ready={false} /></React.StrictMode>);
    paint();
    expect(layer()).toBeNull();
    board.rerender(<React.StrictMode><ArchiveNotice ready /></React.StrictMode>);
    paint();
    const pieces = [...layer().children];
    expect(pieces.length).toBeGreaterThan(0);
    act(() => {
      jest.advanceTimersByTime(6000);
      end(pieces[0].firstChild, 'flip');
      for (const piece of pieces.slice(1)) end(piece, 'archive-confetti-fall');
    });
    expect(layer()).toBeInTheDocument();
    act(() => { end(pieces[0], 'archive-confetti-fall'); });
    expect(layer()).toBeNull();

    board.unmount();
    render(<React.StrictMode><ArchiveNotice ready /></React.StrictMode>);
    paint();
    expect(layer()).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'It’s been a good ride!' }));
    expect(layer()).toHaveAttribute('aria-hidden', 'true');
    motion.matches = true;
    act(() => { motion.dispatchEvent(new Event('change')); });
    expect(layer()).toBeNull();
  });

  test('each click adds a wave, and only the wave that finishes is removed', () => {
    render(<React.StrictMode><ArchiveNotice ready /></React.StrictMode>);
    paint();
    const original = layer();
    const firstPiece = original.firstElementChild;
    const originalStyle = firstPiece.getAttribute('style');
    const button = screen.getByRole('button', { name: 'It’s been a good ride!' });
    for (let i = 0; i < 6; i++) fireEvent.click(button);

    const waves = [...document.querySelectorAll('[data-archive-confetti="replay"]')];
    expect(waves).toHaveLength(6);
    expect(waves.every(wave => wave.childElementCount > 0)).toBe(true);
    expect(original.firstElementChild).toBe(firstPiece);
    expect(firstPiece.getAttribute('style')).toBe(originalStyle);
    act(() => {
      for (const piece of [...waves[3].children]) end(piece);
    });
    expect(waves[3]).not.toBeInTheDocument();
    expect(original).toBeInTheDocument();
    expect(waves[5]).toBeInTheDocument();
    expect(document.querySelectorAll('[data-archive-confetti]')).toHaveLength(6);

    motion.matches = true;
    act(() => { motion.dispatchEvent(new Event('change')); });
    expect(layer()).toBeNull();
  });

  test('keeps the farewell still for reduced motion without using up the first play', () => {
    motion.matches = true;
    const board = render(<ArchiveNotice ready />);
    paint();
    expect(layer()).toBeNull();
    expect(screen.queryByTitle('Replay confetti')).toBeNull();
    expect(screen.getByText('It’s been a good ride!')).toBeVisible();
    board.unmount();
    motion.matches = false;
    render(<ArchiveNotice ready />);
    paint();
    expect(layer()).toBeInTheDocument();
  });
});
