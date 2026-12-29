import { cubicBezier, steps, type CSSTransitionProperties } from 'react-native-reanimated';

/** Shared motion. Everything here runs off the JavaScript thread and only moves or fades. */
export const EASE_OUT = cubicBezier(0.23, 1, 0.32, 1);

export const pressMotion = {
  transitionProperty: 'transform',
  transitionDuration: 120,
  transitionTimingFunction: EASE_OUT,
} as const;

/** Marks fade and grow in and out. Interrupting one half way carries on from where it is. */
export const markMotion: CSSTransitionProperties = {
  transitionProperty: ['opacity', 'transform'],
  transitionDuration: 140,
  transitionTimingFunction: EASE_OUT,
};

/** A pet drops in with a small bounce. */
export const arrive = {
  '0%': { opacity: 0, transform: [{ scale: 0.7 }] },
  '55%': { opacity: 1, transform: [{ scale: 1.1 }] },
  '100%': { opacity: 1, transform: [{ scale: 1 }] },
};

export const shake = {
  '0%': { transform: [{ translateX: '0%' }] },
  '20%': { transform: [{ translateX: '-7%' }] },
  '45%': { transform: [{ translateX: '6%' }] },
  '70%': { transform: [{ translateX: '-3%' }] },
  '100%': { transform: [{ translateX: '0%' }] },
};

/** The winning jump: crouch, leap, land, settle. */
export const jump = {
  '0%': { transform: [{ translateY: '0%' }, { scaleX: 1 }, { scaleY: 1 }] },
  '18%': { transform: [{ translateY: '4%' }, { scaleX: 1.1 }, { scaleY: 0.88 }] },
  '48%': { transform: [{ translateY: '-34%' }, { scaleX: 0.95 }, { scaleY: 1.06 }] },
  '78%': { transform: [{ translateY: '2%' }, { scaleX: 1.08 }, { scaleY: 0.92 }] },
  '100%': { transform: [{ translateY: '0%' }, { scaleX: 1 }, { scaleY: 1 }] },
};

/** A pet in the wrong square: it lands, shakes its head and leaves. */
export const reject = {
  '0%': { opacity: 0, transform: [{ translateX: '0%' }, { scale: 0.7 }] },
  '15%': { opacity: 1, transform: [{ translateX: '0%' }, { scale: 1.05 }] },
  '30%': { opacity: 1, transform: [{ translateX: '-9%' }, { scale: 1 }] },
  '42%': { opacity: 1, transform: [{ translateX: '8%' }, { scale: 1 }] },
  '54%': { opacity: 1, transform: [{ translateX: '-6%' }, { scale: 1 }] },
  '66%': { opacity: 1, transform: [{ translateX: '0%' }, { scale: 1 }] },
  '100%': { opacity: 0, transform: [{ translateX: '0%' }, { scale: 0.7 }] },
};

export const flash = {
  '0%': { opacity: 0 },
  '15%': { opacity: 1 },
  '66%': { opacity: 1 },
  '100%': { opacity: 0 },
};

export const SPIN_FRAMES = 16;
export const SPIN_MS = 640;

/** Shows the frames of a full turn one after another. */
export const fullTurn = {
  animationName: {
    from: { transform: [{ translateX: '0%' }] },
    to: { transform: [{ translateX: '-100%' }] },
  },
  animationDuration: SPIN_MS,
  animationTimingFunction: steps(SPIN_FRAMES),
  animationFillMode: 'both',
} as const;

const show = { '0%': { opacity: 1 }, '99%': { opacity: 1 }, '100%': { opacity: 0 } };
const wait = { '0%': { opacity: 0 }, '99%': { opacity: 0 }, '100%': { opacity: 1 } };
export const duringSpin = { animationName: show, animationDuration: SPIN_MS } as const;
export const afterSpin = { animationName: wait, animationDuration: SPIN_MS } as const;

const wink = {
  '0%': { opacity: 0 },
  '95%': { opacity: 0 },
  '96%': { opacity: 1 },
  '99%': { opacity: 1 },
  '100%': { opacity: 0 },
};
export const blink = (seed: number) =>
  ({
    animationName: wink,
    animationDuration: 4200 + ((seed * 730) % 2600),
    animationDelay: 900 + ((seed * 410) % 1900),
    animationIterationCount: 'infinite',
  }) as const;

/** A found pet drops from above, squashes as it lands and springs back up. */
export const drop = {
  '0%': { opacity: 0, transform: [{ translateY: '-70%' }, { scaleX: 1.05 }, { scaleY: 1.05 }] },
  '12%': { opacity: 1, transform: [{ translateY: '-58%' }, { scaleX: 1.05 }, { scaleY: 1.05 }] },
  '45%': { opacity: 1, transform: [{ translateY: '4%' }, { scaleX: 1.18 }, { scaleY: 0.82 }] },
  '66%': { opacity: 1, transform: [{ translateY: '-16%' }, { scaleX: 0.95 }, { scaleY: 1.07 }] },
  '86%': { opacity: 1, transform: [{ translateY: '1%' }, { scaleX: 1.05 }, { scaleY: 0.95 }] },
  '100%': { opacity: 1, transform: [{ translateY: '0%' }, { scaleX: 1 }, { scaleY: 1 }] },
};

/** Gardens rise into place one after another when a board opens. */
export const rise = { from: { opacity: 0, transform: [{ translateY: 22 }, { scale: 0.94 }] } };

export const pop = {
  '0%': { transform: [{ scale: 1 }] },
  '35%': { transform: [{ scale: 1.32 }] },
  '100%': { transform: [{ scale: 1 }] },
};
