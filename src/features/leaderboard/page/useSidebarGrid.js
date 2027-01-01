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
      // Measure the desktop grid even when the previous viewport used a dialog.
      // The stacked search toolbar is taller and would otherwise keep it stuck.
      const style = getComputedStyle(element);
      const start = element.getBoundingClientRect().top + window.scrollY
        + parseFloat(style.getPropertyValue('--grid-inset'))
        + parseFloat(style.getPropertyValue('--grid-toolbar'))
        + parseFloat(style.rowGap);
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
