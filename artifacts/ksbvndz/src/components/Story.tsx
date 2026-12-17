import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { PHOTOS } from '@/data/site';

const BIO =
  "KsBvndz is a Toronto-based rapper whose music maps the grey zones between ambition and survival. Raised in the city's east end, his sound fuses raw drill energy with confessional storytelling, each track a dispatch from the city's untold corners.";

function Word({ word, progress, range }: { word: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return (
    <>
      <motion.span style={{ opacity }}>{word}</motion.span>{' '}
    </>
  );
}

function Parallax({ src, alt, className, strength = 10 }: { src: string; alt: string; className: string; strength?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [`-${strength}%`, `${strength}%`]);
  return (
    <div ref={ref} className={`relative overflow-hidden bg-ember ${className}`}>
      <motion.img
        src={src}
        alt={alt}
        loading="lazy"
        className="absolute inset-0 h-full w-full scale-[1.22] object-cover"
        style={reduce ? undefined : { y }}
      />
    </div>
  );
}

export function Story() {
  const reduce = useReducedMotion();
  const para = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: para, offset: ['start 82%', 'end 45%'] });
  const words = BIO.split(' ');

  return (
    <section id="story" aria-labelledby="story-title" className="relative bg-soot px-[var(--pad)] py-28 md:py-40">
      <div className="mx-auto grid max-w-[1680px] gap-x-10 gap-y-14 lg:grid-cols-12">
        <h2
          id="story-title"
          className="display wd text-[clamp(2.25rem,4vw,4rem)] font-[720] [--wd:70] lg:col-span-3 lg:pt-3"
        >
          Untold corners
        </h2>

        <p
          ref={para}
          className="wd max-w-[30ch] text-[clamp(1.65rem,3.5vw,3.6rem)] font-[480] leading-[1.1] tracking-[-0.015em] [--wd:92] lg:col-span-9"
        >
          {reduce
            ? BIO
            : words.map((w, i) => (
                <Word key={i} word={w} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} />
              ))}
        </p>

        <div className="grid grid-cols-12 gap-4 md:gap-8 lg:col-span-12 lg:mt-10">
          <Parallax
            src={PHOTOS[0].src}
            alt={PHOTOS[0].alt}
            className="col-span-7 aspect-[4/5] md:col-span-5 lg:col-span-4 lg:col-start-4"
          />
          <Parallax
            src={PHOTOS[2].src}
            alt={PHOTOS[2].alt}
            className="col-span-5 mt-24 aspect-[3/4] md:col-span-4 md:mt-40 lg:col-span-3"
            strength={16}
          />

          <dl className="col-span-12 mt-6 grid grid-cols-2 gap-x-8 gap-y-6 self-end border-t border-smoke pt-6 text-meta md:col-span-3 md:mt-0 md:grid-cols-1 lg:col-span-2">
            <div>
              <dt className="text-pale">Based in</dt>
              <dd className="mt-0.5 font-semibold">Toronto, east end</dd>
            </div>
            <div>
              <dt className="text-pale">Debut album</dt>
              <dd className="mt-0.5 font-semibold">Days Gone, 2024</dd>
            </div>
            <div>
              <dt className="text-pale">Releases</dt>
              <dd className="mt-0.5 font-semibold">20+</dd>
            </div>
            <div>
              <dt className="text-pale">Label</dt>
              <dd className="mt-0.5 font-semibold">Streameum Entertainment</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
