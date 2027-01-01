import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@ui-sdk/react/button';
import Confetti from '@tholman/confetti';

const seenKey = 'jslb:archive-confetti:2026-12';
const farewell = 'It’s been a good ride!';

// Confetti randomizes its particles on render. Keep one set for the whole
// shower, even while the visitor searches, switches tabs or resizes.
const Shower = memo(function Shower({ id, total, trigger, onFinish }) {
  const finished = useRef(0);
  const onEnd = event => {
    if (event.animationName !== 'archive-confetti-fall') return;
    if (++finished.current === total) onFinish(id);
  };

  return createPortal(
    <Confetti data-archive-confetti={trigger} aria-hidden="true" total={total} onAnimationEnd={onEnd} />,
    document.body,
  );
});

export default function ArchiveFarewell({ ready }) {
  const [enabled, setEnabled] = useState(false);
  const [showers, setShowers] = useState([]);
  const nextId = useRef(0);
  const launch = useCallback(trigger => {
    const id = nextId.current++;
    const full = Math.min(198, Math.max(54, Math.round(window.innerWidth / 7)));
    setShowers(active => {
      // Every click gets its own wave. Thin overlapping waves on rapid clicks
      // so the first shower can finish without covering the whole board.
      const total = Math.max(12, Math.round(full / (active.length + 1)));
      return [...active, { id, total, trigger }];
    });
  }, []);
  const finish = useCallback(id => {
    setShowers(active => active.filter(shower => shower.id !== id));
  }, []);

  useEffect(() => {
    if (!ready) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => {
      setEnabled(!motion.matches);
      if (motion.matches) setShowers([]);
    };
    updatePreference();
    motion.addEventListener('change', updatePreference);
    // Wait until the loaded board can paint. A background tab and React's
    // StrictMode mount check should not consume the visitor's first play.
    function autoPlay() {
      if (document.hidden) {
        document.addEventListener('visibilitychange', autoPlay, { once: true });
        return;
      }
      if (motion.matches) return;
      try {
        if (localStorage.getItem(seenKey)) return;
        localStorage.setItem(seenKey, '1');
      } catch {
        // With storage blocked, leave replay available without autoplaying on every visit.
        return;
      }
      launch('auto');
    }
    const frame = requestAnimationFrame(autoPlay);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', autoPlay);
      motion.removeEventListener('change', updatePreference);
    };
  }, [ready, launch]);

  if (!enabled) return <span className="archive-farewell">{farewell}</span>;
  return <>
    <Button type="button" className="archive-farewell" title="Replay confetti"
      onClick={() => launch('replay')}>{farewell}</Button>
    {showers.map(shower => <Shower key={shower.id} {...shower} onFinish={finish} />)}
  </>;
}
