'use client'

import { motion, useReducedMotion, type HTMLMotionProps } from 'framer-motion'
import { cn } from '@/lib/cn'

export type FadeInProps = Omit<
  HTMLMotionProps<'div'>,
  'animate' | 'initial' | 'transition'
> & {
  delay?: number
  duration?: number
  offset?: number
}

export function FadeIn({
  delay = 0,
  duration = 0.3,
  offset = 8,
  className,
  ...props
}: FadeInProps) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.div
      {...props}
      initial={reduceMotion ? false : { opacity: 0, y: offset }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduceMotion ? { duration: 0 } : { duration, delay, ease: 'easeOut' }}
      className={cn(
        'motion-reduce:[opacity:1!important] motion-reduce:[transform:none!important]',
        className,
      )}
    />
  )
}
