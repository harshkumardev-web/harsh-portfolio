import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';

const AUTO_SLIDE_MS = 4800;

function getCircularOffset(index, activeIndex, total) {
  let diff = index - activeIndex;
  const half = Math.floor(total / 2);
  if (diff > half) diff -= total;
  if (diff < -half) diff += total;
  return diff;
}

function Gallery3DCarousel({
  items,
  renderItem,
  ariaLabel = '3D gallery carousel',
  variant = 'projects',
  autoIntervalMs = AUTO_SLIDE_MS,
  reverse = false,
}) {
  const total = items.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPausedByHover, setIsPausedByHover] = useState(false);
  const [isPausedByFocus, setIsPausedByFocus] = useState(false);
  const [isUserPaused, setIsUserPaused] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 720 : false
  );
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  const rootRef = useRef(null);
  const mobileTrackRef = useRef(null);
  const touchPauseTimerRef = useRef(null);
  const [isTouchPaused, setIsTouchPaused] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 720px)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onSize = (e) => setIsMobile(e.matches);
    const onMotion = (e) => setReducedMotion(e.matches);
    setIsMobile(mq.matches);
    setReducedMotion(motionMq.matches);
    mq.addEventListener?.('change', onSize);
    motionMq.addEventListener?.('change', onMotion);
    return () => {
      mq.removeEventListener?.('change', onSize);
      motionMq.removeEventListener?.('change', onMotion);
    };
  }, []);

  // Only auto-advance while this gallery is actually visible in the viewport
  useEffect(() => {
    const el = rootRef.current;
    if (!el || !('IntersectionObserver' in window)) {
      setIsInView(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    return () => {
      if (touchPauseTimerRef.current) clearTimeout(touchPauseTimerRef.current);
    };
  }, []);

  const scrollMobileTo = useCallback((idx) => {
    const track = mobileTrackRef.current;
    if (!track) return;
    const child = track.children[idx];
    if (!child) return;
    const targetLeft = child.offsetLeft - (track.clientWidth - child.offsetWidth) / 2;
    track.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
  }, []);

  const goTo = useCallback(
    (nextIndex) => {
      const normalized = ((nextIndex % total) + total) % total;
      setActiveIndex(normalized);
      if (isMobile) {
        scrollMobileTo(normalized);
      }
    },
    [isMobile, scrollMobileTo, total]
  );

  const handlePrev = useCallback(() => goTo(activeIndex - 1), [activeIndex, goTo]);
  const handleNext = useCallback(() => goTo(activeIndex + 1), [activeIndex, goTo]);

  const shouldAutoPlay =
    total > 1 &&
    isInView &&
    !isUserPaused &&
    !isPausedByHover &&
    !isPausedByFocus &&
    !isTouchPaused &&
    !reducedMotion;

  useEffect(() => {
    if (!shouldAutoPlay) return undefined;
    const step = reverse ? -1 : 1;
    const timer = setInterval(() => {
      setActiveIndex((prev) => {
        const next = ((prev + step) % total + total) % total;
        if (isMobile) {
          scrollMobileTo(next);
        }
        return next;
      });
    }, autoIntervalMs);
    return () => clearInterval(timer);
  }, [autoIntervalMs, isMobile, reverse, scrollMobileTo, shouldAutoPlay, total]);

  // Keep pagination dot synced when the user swipes manually on mobile
  const handleMobileScroll = useCallback(() => {
    const track = mobileTrackRef.current;
    if (!track) return;
    const center = track.scrollLeft + track.clientWidth / 2;
    let closestIdx = 0;
    let minDist = Infinity;
    Array.from(track.children).forEach((child, idx) => {
      const childCenter = child.offsetLeft + child.offsetWidth / 2;
      const dist = Math.abs(childCenter - center);
      if (dist < minDist) {
        minDist = dist;
        closestIdx = idx;
      }
    });
    setActiveIndex((prev) => (prev === closestIdx ? prev : closestIdx));
  }, []);

  const handleTouchInteract = useCallback(() => {
    setIsTouchPaused(true);
    if (touchPauseTimerRef.current) clearTimeout(touchPauseTimerRef.current);
    touchPauseTimerRef.current = setTimeout(() => {
      setIsTouchPaused(false);
    }, 6000);
  }, []);

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      handlePrev();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      handleNext();
    }
  };

  if (total === 0) return null;

  return (
    <div
      ref={rootRef}
      className={`gallery3d gallery3d--${variant}`}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      onMouseEnter={() => setIsPausedByHover(true)}
      onMouseLeave={() => setIsPausedByHover(false)}
      onFocusCapture={() => setIsPausedByFocus(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsPausedByFocus(false);
        }
      }}
      onKeyDown={handleKeyDown}
    >
      {/* Desktop / Tablet 3D Perspective Stage */}
      {!isMobile ? (
        <div className="gallery3d__viewport">
          <button
            type="button"
            className="gallery3d__arrow gallery3d__arrow--prev"
            onClick={handlePrev}
            aria-label="Previous slide"
          >
            <ChevronLeft size={19} aria-hidden="true" />
          </button>

          <div className="gallery3d__stage">
            {items.map((item, index) => {
              const offset = getCircularOffset(index, activeIndex, total);
              const isCenter = offset === 0;
              const isAdjacent = Math.abs(offset) === 1;
              const clamped = Math.max(-2, Math.min(2, offset));
              const slotClass = isCenter
                ? 'gallery3d__slide--center'
                : clamped === -1
                  ? 'gallery3d__slide--prev'
                  : clamped === 1
                    ? 'gallery3d__slide--next'
                    : clamped < -1
                      ? 'gallery3d__slide--far-left'
                      : 'gallery3d__slide--far-right';

              return (
                <div
                  key={item.id}
                  className={`gallery3d__slide ${slotClass}`}
                  aria-hidden={!isCenter && !isAdjacent}
                  onClick={
                    isAdjacent
                      ? (event) => {
                          event.preventDefault();
                          goTo(index);
                        }
                      : undefined
                  }
                >
                  <div
                    className="gallery3d__slide-inner"
                    inert={!isCenter ? true : undefined}
                  >
                    {renderItem(item, index, isCenter)}
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            className="gallery3d__arrow gallery3d__arrow--next"
            onClick={handleNext}
            aria-label="Next slide"
          >
            <ChevronRight size={19} aria-hidden="true" />
          </button>
        </div>
      ) : (
        /* Mobile Native Touch Scroll-Snap Track */
        <div
          ref={mobileTrackRef}
          className="gallery3d__mobile-track"
          onScroll={handleMobileScroll}
          onTouchStart={handleTouchInteract}
          onPointerDown={handleTouchInteract}
        >
          {items.map((item, index) => (
            <div key={item.id} className="gallery3d__mobile-slide">
              {renderItem(item, index, index === activeIndex)}
            </div>
          ))}
        </div>
      )}

      {/* Controls Bar: Counter, Dots & Pause/Play */}
      <div className="gallery3d__controls">
        <span className="gallery3d__counter">
          {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </span>

        <div className="gallery3d__dots" role="tablist" aria-label="Select slide">
          {items.map((item, index) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={index === activeIndex}
              aria-label={`Show slide ${index + 1}: ${item.title}`}
              className={`gallery3d__dot ${index === activeIndex ? 'gallery3d__dot--active' : ''}`}
              onClick={() => goTo(index)}
            />
          ))}
        </div>

        <button
          type="button"
          className="gallery3d__play-btn"
          onClick={() => setIsUserPaused((prev) => !prev)}
          aria-label={isUserPaused ? 'Resume auto-sliding' : 'Pause auto-sliding'}
        >
          {isUserPaused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
          <span>{isUserPaused ? 'Play' : 'Pause'}</span>
        </button>
      </div>
    </div>
  );
}

export default Gallery3DCarousel;
