import type { TargetAndTransition, Variants } from "framer-motion";

export const motionEase = [0.22, 1, 0.36, 1] as const;

export const defaultTransition = {
  duration: 0.6,
  ease: motionEase,
};

export const quickTransition = {
  duration: 0.28,
  ease: motionEase,
};

export const defaultViewport = { once: true, margin: "-80px" };

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: defaultTransition,
  },
};

export const fadeLeft: Variants = {
  hidden: { opacity: 0, x: -34 },
  visible: {
    opacity: 1,
    x: 0,
    transition: defaultTransition,
  },
};

export const fadeRight: Variants = {
  hidden: { opacity: 0, x: 34 },
  visible: {
    opacity: 1,
    x: 0,
    transition: defaultTransition,
  },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.94 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: defaultTransition,
  },
};

export const staggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.08,
    },
  },
};

export const cardHover: TargetAndTransition = {
  y: -6,
  transition: { type: "spring", stiffness: 260, damping: 22 },
};
