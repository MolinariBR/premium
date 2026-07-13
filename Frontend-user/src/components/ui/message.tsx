import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

const messageVariants = cva('mb-3 flex min-w-0', {
  variants: {
    align: {
      start: 'justify-start',
      end: 'justify-end',
      center: 'justify-center',
    },
  },
  defaultVariants: {
    align: 'start',
  },
})

interface MessageProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof messageVariants> {}

const Message = React.forwardRef<HTMLDivElement, MessageProps>(({ className, align, ...props }, ref) => (
  <div ref={ref} className={cn(messageVariants({ align }), className)} {...props} />
))
Message.displayName = 'Message'

const MessageLayout = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn('flex max-w-[75%] items-end gap-2', className)} {...props} />
))
MessageLayout.displayName = 'MessageLayout'

const MessageAvatar = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white', className)}
    {...props}
  />
))
MessageAvatar.displayName = 'MessageAvatar'

const MessageBody = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn('min-w-0', className)} {...props} />
))
MessageBody.displayName = 'MessageBody'

const MessageHeader = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(({ className, ...props }, ref) => (
  <p ref={ref} className={cn('mb-0.5 px-1 text-[11px] text-muted-foreground', className)} {...props} />
))
MessageHeader.displayName = 'MessageHeader'

const messageBubbleVariants = cva('rounded-2xl px-3.5 py-2 text-sm', {
  variants: {
    variant: {
      default: 'bg-primary text-primary-foreground',
      secondary: 'bg-accent text-accent-foreground',
      system: 'rounded-full bg-muted px-3 py-1 text-[11px] text-muted-foreground',
    },
  },
  defaultVariants: {
    variant: 'secondary',
  },
})

interface MessageBubbleProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof messageBubbleVariants> {}

const MessageBubble = React.forwardRef<HTMLDivElement, MessageBubbleProps>(({ className, variant, ...props }, ref) => (
  <div ref={ref} className={cn(messageBubbleVariants({ variant }), className)} {...props} />
))
MessageBubble.displayName = 'MessageBubble'

const MessageMeta = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(({ className, ...props }, ref) => (
  <p ref={ref} className={cn('mt-0.5 px-1 text-[10px] text-muted-foreground', className)} {...props} />
))
MessageMeta.displayName = 'MessageMeta'

export { Message, MessageLayout, MessageAvatar, MessageBody, MessageHeader, MessageBubble, MessageMeta }
