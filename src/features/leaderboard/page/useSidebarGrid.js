import { useLayoutEffect, useRef, useState } from 'react';

export default function useSidebarGrid() {
  const layout = useRef(null);
  const [showStatsDialog, setShowStatsDialog] = useState(false);
  useLayoutEffect(() => {
    const element = layout.current;
    let frame = null;
    const measure = () => {
      if (window.matchMedia('(max-width: 1120px), (max-height: 700px)').matches) {
        delete element.dataset.railLayout;
        setShowStatsDialog(true);
        return;
      }
      const primary = element.querySelector('.flow-primary');
      const columns = element.querySelector('.flow-columns');
      const gap = parseFloat(getComputedStyle(element).rowGap);
      const start = primary.getBoundingClientRect().top + window.scrollY + columns.getBoundingClientRect().height + gap;
      const height = Math.floor(window.innerHeight - start - 16);
      element.style.setProperty('--flow-rail-height', `${height}px`);
      element.dataset.railDensity = height < 660 ? 'compact' : 'regular';
      const needsDialog = height < 560;
      element.dataset.railLayout = needsDialog ? 'dialog' : 'columns';
      setShowStatsDialog(needsDialog);
    };
    const schedule = () => {
      if (frame !== null) return;
      frame = requestAnimationFrame(() => { frame = null; measure(); });
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(element.previousElementSibling);
    observer.observe(element.querySelector('.flow-scope'));
    window.addEventListener('resize', schedule);
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', schedule);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, []);
  return { layout, showStatsDialog };
}
