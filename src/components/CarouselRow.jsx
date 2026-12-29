import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function CarouselRow({ children }) {
  const scrollRef = useRef(null);

  const slide = (dir) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: 'smooth' });
  };

  return (
    <div className="carousel-wrapper">
      <button
        type="button"
        className="carousel-arrow left"
        onClick={() => slide(-1)}
        aria-label="Scroll left"
      >
        <ChevronLeft size={20} />
      </button>

      <div className="carousel-row hide-scrollbar" ref={scrollRef}>
        {children}
      </div>

      <button
        type="button"
        className="carousel-arrow right"
        onClick={() => slide(1)}
        aria-label="Scroll right"
      >
        <ChevronRight size={20} />
      </button>
    </div>
  );
}
