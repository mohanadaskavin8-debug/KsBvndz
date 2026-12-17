import { useLayoutEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { PHOTOS } from '@/data/site';
import { useCinematic } from '@/hooks/use-media-query';

const STILL = `${import.meta.env.BASE_URL}blue-green-poster.jpg`;

type Item = { src: string; alt: string; w: number; h: number; size: string; align: string; caption?: string };

const ITEMS: Item[] = [
  { ...PHOTOS[1], size: 'lg:h-[66vh]', align: 'self-start' },
  { src: STILL, alt: 'KsBvndz and a friend in a boarded-up doorway, a still from the Blue & Green video', w: 1280, h: 720, size: 'lg:h-[48vh]', align: 'self-end', caption: 'Still from Blue & Green' },
  { ...PHOTOS[3], size: 'lg:h-[60vh]', align: 'self-start' },
];

export function Photos() {
  const cinematic = useCinematic();
  const section = useRef<HTMLElement>(null);
  const strip = useRef<HTMLUListElement>(null);
  const [travel, setTravel] = useState(0);

  useLayoutEffect(() => {
    const el = strip.current;
    if (!el || !cinematic) return;
    const measure = () => setTravel(Math.max(0, el.scrollWidth - window.innerWidth));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [cinematic]);

  const { scrollYProgress } = useScroll({ target: section, offset: ['start end', 'end start'] });
  const x = useTransform(scrollYProgress, [0.1, 0.9], [0, -travel]);

  return (
    <section id="photos" ref={section} aria-labelledby="photos-title" className="relative overflow-hidden bg-soot py-24 md:py-32">
      <h2
        id="photos-title"
        className="display wd px-[var(--pad)] text-[min(11vw,2.75rem)] font-[780] [--wd:100] md:text-[clamp(2.75rem,8vw,8.5rem)]"
      >
        Photos
      </h2>

      <motion.ul
        ref={strip}
        style={cinematic ? { x } : undefined}
        className={`mt-12 flex gap-4 px-[var(--pad)] md:mt-16 md:gap-6 lg:h-[70vh] lg:gap-10 ${
          cinematic ? 'w-max will-change-transform' : 'no-scrollbar snap-x snap-mandatory overflow-x-auto'
        }`}
        data-lenis-prevent-touch
      >
        {ITEMS.map((item, i) => (
          <li key={i} className={`shrink-0 snap-start ${item.align}`}>
            <figure>
              <img
                src={item.src}
                alt={item.alt}
                loading="lazy"
                className={`h-[52vh] max-h-[460px] w-auto object-cover lg:max-h-none ${item.size}`}
                style={{ aspectRatio: `${item.w} / ${item.h}` }}
              />
              {item.caption && <figcaption className="mt-3 text-meta text-pale">{item.caption}</figcaption>}
            </figure>
          </li>
        ))}
      </motion.ul>
    </section>
  );
}
