'use client';

import { Pause, Play } from 'lucide-react';
import { type ReactNode, useEffect, useRef, useState } from 'react';

/**
 * The cover's photograph with its water and clouds moving, laid over the still one. The ice
 * stays where it is, so the name keeps its place behind it. It is fetched once the page has
 * loaded, and never for someone who asked for less motion or less data.
 */
export function MovingPicture({
  name,
  picture,
  children,
}: {
  name: string;
  /** The still photograph, under the moving one. */
  picture: ReactNode;
  /** What is drawn over both. */
  children: ReactNode;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [wanted, setWanted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [stopped, setStopped] = useState(false);

  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
    const decide = () => {
      const moves = !still.matches && !connection?.saveData;
      setWanted(moves);
      if (!moves) setPlaying(false);
    };
    if (document.readyState === 'complete') decide();
    else window.addEventListener('load', decide, { once: true });
    still.addEventListener('change', decide);
    return () => {
      window.removeEventListener('load', decide);
      still.removeEventListener('change', decide);
    };
  }, []);

  useEffect(() => {
    const element = video.current;
    if (!wanted || !element) return;
    const seen = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !stopped) element.play().catch(() => {});
      else element.pause();
    });
    seen.observe(element);
    return () => seen.disconnect();
  }, [wanted, stopped]);

  return (
    <>
      <div className="home-landscape">
        {picture}
        {wanted && (
          <video
            ref={video}
            aria-hidden
            muted
            loop
            playsInline
            disablePictureInPicture
            preload="auto"
            data-playing={playing}
            onPlaying={() => setPlaying(true)}
            className="home-moving"
          >
            <source src={`/covers/${name}.av1.mp4`} type='video/mp4; codecs="av01.0.12M.10"' />
            <source src={`/covers/${name}.mp4`} type="video/mp4" />
          </video>
        )}
        {children}
      </div>
      {wanted && playing && (
        <button
          type="button"
          aria-label={stopped ? 'Play the background' : 'Pause the background'}
          onClick={() => setStopped(!stopped)}
          className="home-pause tap"
        >
          {stopped ? <Play aria-hidden /> : <Pause aria-hidden />}
        </button>
      )}
    </>
  );
}
