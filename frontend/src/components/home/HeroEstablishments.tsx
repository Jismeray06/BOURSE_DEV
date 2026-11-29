'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { EstablishmentIcon, logoSrc, useEstablishments } from '../panels/establishments';
import { ESTABLISHMENT_INFO } from './establishment-info';
import { HomeText } from './HomepageEditor';

const SLIDE_DURATION_MS = 4000;
const ARROW_CLS = {
  light: 'border-slate-300 text-slate-600 hover:border-blue-600 hover:text-blue-600',
  dark: 'border-white/30 text-white hover:border-white hover:bg-white/10',
};

// La roue est vue de face, sans aucun décalage de travers : de haut en bas sur grand écran,
// de gauche à droite sur téléphone.
const WHEEL_RADIUS = { vertical: 190, horizontal: 125 };
const WHEEL_STEP_DEG = 36;
// Distance en pixels à partir de laquelle un glissement du doigt fait tourner la roue.
const SWIPE_MIN_PX = 40;
// Aspect selon la distance à l'établissement principal : en face (0), juste derrière (1), au fond (2), puis caché (3).
const WHEEL = [
  { scale: 1, opacity: 1 },
  { scale: 0.75, opacity: 0.4 },
  { scale: 0.62, opacity: 0.2 },
  { scale: 0.5, opacity: 0 },
];

// Position d'un établissement par rapport au principal, en tournant en boucle :
// positive pour ceux qui arrivent (au-dessus), négative pour ceux qui sont déjà passés (en dessous).
function wheelOffset(slide: number, activeIndex: number, count: number) {
  const ahead = (slide - activeIndex + count) % count;
  return ahead <= count / 2 ? ahead : ahead - count;
}

const PHONE_QUERY = '(max-width: 639px)';
const subscribePhone = (onChange: () => void) => {
  const media = window.matchMedia(PHONE_QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
};
const useIsPhone = () => useSyncExternalStore(subscribePhone, () => window.matchMedia(PHONE_QUERY).matches, () => false);

// Roue des établissements en haut de la page d'accueil : le principal est en couleur et éclairé, les autres sont en retrait.
// Chacun arrive par le haut (par la gauche sur téléphone), passe en face, puis repart en s'assombrissant.
// `tone` indique le fond sur lequel la roue est posée, comme pour le texte du bandeau.
export function HeroEstablishments({ tone = 'dark' }: { tone?: 'light' | 'dark' }) {
  const light = tone === 'light';
  const { establishments, loaded } = useEstablishments();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const phone = useIsPhone();
  const touchStartX = useRef<number | null>(null);
  const count = establishments.length;
  const activeIndex = count ? index % count : 0;
  const arrowCls = `flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border transition ${ARROW_CLS[tone]}`;

  // `index` dans les dépendances : un clic sur une flèche redonne la durée complète à l'établissement affiché.
  useEffect(() => {
    if (paused || count < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setTimeout(() => setIndex((value) => (value + 1) % count), SLIDE_DURATION_MS);
    return () => clearTimeout(timer);
  }, [index, paused, count]);

  if (!loaded) return <div className="mx-auto h-96 w-full max-w-md animate-pulse rounded-3xl bg-slate-300/20" aria-busy="true" />;
  if (!count) return null;

  const rotate = (step: number) => setIndex((activeIndex + step + count) % count);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Établissements"
      onPointerEnter={(event) => { if (event.pointerType === 'mouse') setPaused(true); }}
      onPointerLeave={(event) => { if (event.pointerType === 'mouse') setPaused(false); }}
      onTouchStart={(event) => { touchStartX.current = event.touches[0].clientX; }}
      onTouchEnd={(event) => {
        if (touchStartX.current === null) return;
        const moved = event.changedTouches[0].clientX - touchStartX.current;
        touchStartX.current = null;
        // Glisser vers la droite fait avancer la roue dans son sens de rotation.
        if (Math.abs(moved) >= SWIPE_MIN_PX) rotate(moved > 0 ? 1 : -1);
      }}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="mx-auto mt-12 w-full max-w-sm touch-pan-y sm:mt-0 sm:w-[28rem] sm:max-w-full lg:mr-0 lg:translate-x-6 min-[90rem]:translate-x-14"
    >
      <p className={`text-center text-xs font-semibold uppercase tracking-widest ${light ? 'text-blue-600' : 'text-sky-300'}`}><HomeText contentKey="establishments.4" /></p>

      {/* Sur téléphone, la marge du bas réserve la place du nom. */}
      <ul className={`relative [perspective:900px] ${phone ? 'mb-8 mt-1 h-20 w-full' : 'mt-4 h-[22rem] w-32'}`}>
        {establishments.map((establishment, slide) => {
          const logo = logoSrc(establishment.logoUrl);
          const info = ESTABLISHMENT_INFO[establishment.name];
          const offset = wheelOffset(slide, activeIndex, count);
          const active = offset === 0;
          const distance = Math.min(Math.abs(offset), WHEEL.length - 1);
          const place = WHEEL[distance];
          const angle = Math.sign(offset) * distance * WHEEL_STEP_DEG;
          // Sur téléphone, l'angle est inversé pour que les suivants attendent à gauche.
          const turn = phone ? `rotateY(${-angle}deg)` : `rotateX(${angle}deg)`;
          const radius = phone ? WHEEL_RADIUS.horizontal : WHEEL_RADIUS.vertical;
          return (
            <li
              key={establishment.id}
              aria-hidden={!active}
              className={`pointer-events-none absolute top-1/2 transition-all duration-1000 ease-in-out motion-reduce:transition-none ${phone ? 'left-1/2 -ml-7 -mt-7 h-14 w-14' : 'left-0 -mt-16 h-32 w-32'}`}
              style={{ transform: `translateZ(-${radius}px) ${turn} translateZ(${radius}px) scale(${place.scale})`, opacity: place.opacity, zIndex: WHEEL.length - distance }}
            >
              <span
                className={`flex h-full w-full items-center justify-center rounded-full bg-white transition-all duration-1000 ${phone ? 'p-2' : 'p-4'} ${active ? (phone ? 'shadow-[0_0_20px_5px_rgba(56,189,248,0.55)]' : 'shadow-[0_0_45px_12px_rgba(56,189,248,0.55)]') : 'grayscale brightness-75'}`}
              >
                {logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={logo} alt="" className="h-full w-full object-contain" />
                ) : (
                  <EstablishmentIcon name={establishment.name} className={`${phone ? 'h-7 w-7' : 'h-12 w-12'} ${active ? 'text-blue-600' : 'text-slate-600'}`} />
                )}
              </span>
              {/* Le nom tourne avec son logo : à côté sur grand écran (effacé au fond de la roue, où il serait illisible),
                  en dessous sur téléphone, pour le seul principal car les noms voisins se chevaucheraient. */}
              <div className={`absolute transition-opacity duration-700 ${phone ? `left-1/2 top-full mt-2.5 w-64 -translate-x-1/2 text-center ${active ? 'opacity-100' : 'opacity-0'}` : `left-full top-1/2 ml-8 w-64 -translate-y-1/2 xl:w-72 ${distance > 1 ? 'opacity-0' : 'opacity-100'}`}`}>
                <h2 className={`text-balance text-sm font-bold leading-tight sm:text-2xl ${light ? 'text-[#0b2c55]' : 'text-white'}`}>{establishment.name}</h2>
                {/* La présentation n'accompagne que le principal, et seulement quand l'écran est assez large. */}
                {info && <p className={`mt-2 hidden text-sm leading-relaxed transition-opacity duration-700 sm:block ${active ? 'opacity-100' : 'opacity-0'} ${light ? 'text-slate-600' : 'text-slate-100'}`}>{info}</p>}
              </div>
            </li>
          );
        })}
      </ul>

      {count > 1 && (
        <div className="mt-4 hidden w-32 items-center justify-center gap-4 sm:flex">
          <button type="button" onClick={() => rotate(-1)} aria-label="Établissement précédent" className={arrowCls}>
            <ChevronUp className="h-5 w-5" aria-hidden />
          </button>
          <button type="button" onClick={() => rotate(1)} aria-label="Établissement suivant" className={arrowCls}>
            <ChevronDown className="h-5 w-5" aria-hidden />
          </button>
        </div>
      )}
    </section>
  );
}
