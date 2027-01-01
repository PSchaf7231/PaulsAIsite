'use client';

import {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {usePathname} from 'next/navigation';
import styles from './madison-invite.module.css';

// This invitation only contains a local portrait. Only a tap can mount the call.
const key = 'pb-madison-intro-v1';
type Phase = 'waiting' | 'invite' | 'compact' | 'quiet';
function remember(value: 'compact' | 'quiet') {
  try { sessionStorage.setItem(key, value); } catch { /* Private browsing */ }
}
function initialPhase(): Phase {
  try {
    const saved = sessionStorage.getItem(key);
    if (saved === 'quiet' || saved === 'compact') return saved;
  } catch { /* Keep the in-memory state. */ }
  return 'waiting';
}

export default function MadisonInvite({onOpen, used}: {onOpen: () => void; used: boolean}) {
  const path = usePathname();
  const [phase, setPhase] = useState<Phase>(() => used ? 'quiet' : initialPhase());
  const [blocked, setBlocked] = useState(false);
  const [heroTop, setHeroTop] = useState<number>();
  const [left, setLeft] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const start = useRef<number | null>(null);
  const swiped = useRef(false);
  const expanded = phase === 'invite';
  const floating = expanded || phase === 'compact';

  useEffect(() => {
    if (phase === 'waiting') {
      // The site loads the widget after hydration. Count from the page visit.
      const timer = window.setTimeout(() => {
        remember('compact');
        setPhase('invite');
      }, Math.max(0, 5000 - performance.now()));
      return () => clearTimeout(timer);
    }
    if (expanded) {
      const timer = window.setTimeout(() => setPhase('compact'), 12000);
      return () => clearTimeout(timer);
    }
    if (phase === 'quiet') remember('quiet');
  }, [phase, expanded]);

  // Keep the strip link available instead of floating over forms, menus or dialogs.
  useLayoutEffect(() => {
    if (!floating) return;
    function check() {
      const rect = box.current?.getBoundingClientRect();
      if (!rect) return;
      const busy = document.hidden || !!document.querySelector(
        'input:focus, textarea:focus, select:focus, [contenteditable=true]:focus, dialog[open], [aria-modal=true]:not([hidden]), .mobile-nav[open]'
      );
      // Always measure the default corner, even when using the gap above the hero.
      const bottom = innerHeight - 16 - (parseFloat(getComputedStyle(box.current!).getPropertyValue('--safe')) || 0);
      const top = bottom - Math.max(rect.height, expanded ? 94 : 60);
      const overlap = Array.from(document.querySelectorAll(
        'form, [role=search], .hero-lead-actions, .coastal-search, .listing-filters, .map-shell'
      )).some(el => {
        const r = el.getBoundingClientRect();
        return r.width && r.height && r.bottom > top - 8 && r.top < bottom + 8 &&
          r.left < rect.right + 8 && r.right > rect.left - 8;
      });
      const hero = overlap ? document.querySelector('.hero-v2 .coastal-hero-content')?.getBoundingClientRect() : null;
      const slot = hero && hero.top >= 0 && hero.top + 56 <= innerHeight ? hero.top + 3 : undefined;
      setHeroTop(slot);
      setBlocked(busy || (overlap && slot === undefined));
    }
    check();
    const observer = new ResizeObserver(check);
    observer.observe(document.body);
    if (box.current) observer.observe(box.current);
    const events = ['resize','scroll','focusin','focusout','visibilitychange','toggle'];
    events.forEach(name => window.addEventListener(name, check, true));
    return () => {
      observer.disconnect();
      events.forEach(name => window.removeEventListener(name, check, true));
    };
  }, [floating, expanded, left, path]);

  function dismiss() {
    remember('quiet');
    setPhase('quiet');
    requestAnimationFrame(() => trigger.current?.focus({preventScroll:true}));
  }
  function launch() {
    remember('quiet');
    onOpen();
  }
  return <>
    {(!floating || blocked) && <button ref={trigger} type="button" className={styles.strip}
      aria-haspopup="dialog" onClick={launch}>
      <img src="/images/team/3-madison.webp" alt="" />Talk to Madison
    </button>}
    {floating && <div ref={box} className={styles.dock} data-left={left} data-expanded={expanded}
      data-hero={heroTop !== undefined}
      style={{visibility: blocked ? 'hidden' : 'visible', top: heroTop}}
      onKeyDown={e => {
        if (e.key === 'Escape') dismiss();
        if (!expanded && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) setLeft(e.key === 'ArrowLeft');
      }}>
      <button type="button" className={styles.talk} aria-label="Talk to Madison" aria-haspopup="dialog"
        onPointerDown={e => {
          swiped.current = false;
          if (!expanded && e.isPrimary) {
            start.current = e.clientX;
            e.currentTarget.setPointerCapture(e.pointerId);
          }
        }}
        onPointerCancel={() => { start.current = null; swiped.current = true; }}
        onPointerUp={e => {
          if (start.current !== null && Math.abs(e.clientX - start.current) > 12) {
            swiped.current = true;
            setLeft(e.clientX < start.current);
          }
          start.current = null;
        }}
        onClick={e => { if (!swiped.current || e.detail === 0) launch(); }}>
        <img src="/images/team/3-madison.webp" draggable={false} alt="" />
        {expanded ? <span className={styles.words}>
          <strong>Hi, I’m Madison.</strong>
          <span>Buying or renting?</span>
          <b>{heroTop === undefined ? 'Tap to talk' : 'Tap to talk about homes'}</b>
        </span> : <span className={styles.mic} aria-hidden="true">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5M9 22h6"/>
          </svg>
        </span>}
      </button>
      <button type="button" aria-label="Dismiss Madison invitation" className={styles.close} onClick={dismiss}>×</button>
    </div>}
  </>;
}
