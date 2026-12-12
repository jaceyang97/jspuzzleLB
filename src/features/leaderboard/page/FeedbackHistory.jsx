import { Button } from '@ui-sdk/react/button';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Icon } from './shared';
import { feedbackEntries } from './feedbackEntries';

const entries = [...feedbackEntries].reverse();
const recent = 'history';

function readHistory() {
  const slug = new URLSearchParams(window.location.search).get('qa');
  return slug === recent || entries.some(entry => entry.slug === slug) ? slug : null;
}

export function useFeedbackHistory() {
  const [slug, setSlug] = useState(readHistory);
  useEffect(() => {
    const onPop = () => setSlug(readHistory());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const open = () => {
    const url = new URL(window.location.href);
    const returnUrl = url.href;
    url.searchParams.set('qa', recent);
    window.history.pushState({ feedbackReturnUrl: returnUrl }, '', url);
    setSlug(recent);
  };

  const close = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete('qa');
    if (window.history.state?.feedbackReturnUrl === url.href) {
      window.history.back();
    } else {
      window.history.replaceState(window.history.state, '', url);
      setSlug(null);
    }
  };
  return { slug, open, close };
}

const dateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
});
const monthFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short', year: 'numeric', timeZone: 'UTC',
});

export function MessageText({ text }) {
  // Keep a quoted placeholder and its quotation marks on the same line.
  return text.split(/("\[[^\]\n]+\]"|\[[^\]\n]+\])/g).map((part, index) => {
    if (index % 2 === 0) return part;
    const quote = part.startsWith('"') ? '"' : '';
    const token = quote ? part.slice(1, -1) : part;
    return <span className="conversation-insert" key={index}>{quote}<span className="conversation-placeholder">
      <span>[</span>{token.slice(1, -1)}<span>]</span>
    </span>{quote}</span>;
  });
}

export default function FeedbackHistory({ id, slug, onBack, backRef }) {
  const scrollRef = useRef(null);
  useLayoutEffect(() => {
    const scroller = scrollRef.current;
    let lastScrollTop = scroller.scrollTop;
    let hideTimer;
    let observer;
    const position = () => {
      if (!scroller.clientHeight) return false;
      const dateGroup = scroller.querySelector(`[data-entry="${slug}"]`);
      scroller.scrollTop = dateGroup?.offsetTop ?? scroller.scrollHeight;
      lastScrollTop = scroller.scrollTop;
      return true;
    };
    const onScroll = () => {
      if (scroller.scrollTop === lastScrollTop) return;
      lastScrollTop = scroller.scrollTop;
      scroller.setAttribute('data-scrolling', '');
      window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(() => scroller.removeAttribute('data-scrolling'), 700);
    };
    // The rail can change height when its parent measures the ranking layout.
    const frame = window.requestAnimationFrame(() => {
      if (position()) return;
      observer = new ResizeObserver(() => {
        if (position()) observer.disconnect();
      });
      observer.observe(scroller);
    });
    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      observer?.disconnect();
      scroller.removeEventListener('scroll', onScroll);
      window.clearTimeout(hideTimer);
      scroller.removeAttribute('data-scrolling');
    };
  }, [slug]);

  return (
    <section id={id} className="flow-card flow-about selected-sidebar-card feedback-history" aria-label="Past feedback">
      <header>
        <Button ref={backRef} type="button" className="feedback-history-back" aria-label="Back to feedback form" title="Back" onClick={onBack}>
          <Icon name="chevronDown" size={16} />
        </Button>
        <div className="feedback-history-title">
          <span className="feedback-contact-avatar" aria-hidden="true">
            <Icon name="users" size={16} />
          </span>
          <h2>Various Solvers</h2>
        </div>
      </header>
      <div className="feedback-history-scroll" ref={scrollRef} tabIndex={0} role="region" aria-label="Feedback messages">
        {entries.map(entry => (
          <article key={entry.slug} data-entry={entry.slug} aria-label={entry.topic}>
            <time dateTime={entry.date}>{(entry.date.length === 7 ? monthFormat : dateFormat).format(new Date(entry.date))}</time>
            <div className="feedback-incoming">
              {entry.summary
                ? <p className="feedback-message" aria-label="Summary of solver feedback"><MessageText text={entry.summary} /></p>
                : <blockquote className="feedback-message" aria-label="From a solver"><MessageText text={entry.quote} /></blockquote>}
              {entry.reaction && (
                <span className="feedback-reaction" role="img" aria-label={entry.reaction.label}>{entry.reaction.emoji}</span>
              )}
            </div>
            {entry.reply
              ? <p className="feedback-message feedback-response" aria-label="Original reply"><MessageText text={entry.reply} /></p>
              : entry.note && <p className="feedback-message feedback-response" aria-label="Response from the site creator"><MessageText text={entry.note} /></p>}
            {entry.followUp && (
              <blockquote className="feedback-message" aria-label="Solver follow-up">“<MessageText text={entry.followUp} />”</blockquote>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
