import { Variants, Transition } from "framer-motion";

/**
 * Apple-inspired smooth physics transitions
 */
export const springTransition: Transition = {
  type: "spring",
  stiffness: 300,
  damping: 28,
  mass: 0.8,
};

export const gentleSpring: Transition = {
  type: "spring",
  stiffness: 200,
  damping: 24,
};

export const snappySpring: Transition = {
  type: "spring",
  stiffness: 400,
  damping: 32,
};

export const easeOutSmooth: Transition = {
  duration: 0.4,
  ease: [0.16, 1, 0.3, 1], // Apple cubic-bezier
};

/**
 * Page & Container Entrance Variants
 */
export const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.05,
    },
  },
};

export const itemFadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: easeOutSmooth,
  },
};

export const itemScaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.96 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: springTransition,
  },
};

export const cardHoverVariants = {
  rest: { y: 0, scale: 1 },
  hover: {
    y: -3,
    scale: 1.008,
    transition: gentleSpring,
  },
  tap: {
    scale: 0.985,
    transition: { duration: 0.1 },
  },
};

export const buttonTapMotion = {
  whileHover: { scale: 1.02 },
  whileTap: { scale: 0.96 },
  transition: { duration: 0.15 },
};

export const scrollRevealVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.35,
      ease: [0.16, 1, 0.3, 1],
    },
  },
};

export const scrollStaggerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.04,
    },
  },
};

export const scrollViewport = {
  once: true,
  amount: 0.12,
} as const;

export const subtlePulseVariants: Variants = {
  idle: { scale: 1, opacity: 0.9 },
  pulse: {
    scale: [1, 1.04, 1],
    opacity: [0.9, 1, 0.9],
    transition: {
      duration: 3,
      repeat: Infinity,
      ease: "easeInOut",
    },
  },
};
