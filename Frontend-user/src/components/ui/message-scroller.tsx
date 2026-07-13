import * as React from 'react'
import { MessageScroller as MessageScrollerPrimitive } from '@shadcn/react/message-scroller'
import { ArrowDown } from 'lucide-react'

import { cn } from '@/lib/utils'

const MessageScrollerProvider = MessageScrollerPrimitive.Provider

const MessageScroller = React.forwardRef<HTMLDivElement, React.ComponentProps<'div'>>(({ className, ...props }, ref) => (
  <MessageScrollerPrimitive.Root ref={ref} className={cn('relative flex min-h-0 flex-1 flex-col', className)} {...props} />
))
MessageScroller.displayName = 'MessageScroller'

const MessageScrollerViewport = React.forwardRef<HTMLDivElement, React.ComponentProps<'div'>>(({ className, ...props }, ref) => (
  <MessageScrollerPrimitive.Viewport
    ref={ref}
    className={cn('scrollbar-invisible min-h-0 flex-1 overflow-y-auto focus-visible:outline-none', className)}
    {...props}
  />
))
MessageScrollerViewport.displayName = 'MessageScrollerViewport'

const MessageScrollerContent = React.forwardRef<HTMLDivElement, React.ComponentProps<'div'>>(({ className, ...props }, ref) => (
  <MessageScrollerPrimitive.Content ref={ref} className={cn('flex flex-col p-4', className)} {...props} />
))
MessageScrollerContent.displayName = 'MessageScrollerContent'

const MessageScrollerItem = React.forwardRef<HTMLDivElement, React.ComponentProps<'div'> & { messageId?: string; scrollAnchor?: boolean }>(
  ({ className, ...props }, ref) => (
    <MessageScrollerPrimitive.Item ref={ref} className={cn('min-w-0', className)} {...props} />
  ),
)
MessageScrollerItem.displayName = 'MessageScrollerItem'

const MessageScrollerButton = React.forwardRef<HTMLButtonElement, React.ComponentProps<'button'>>(({ className, children, ...props }, ref) => (
  <MessageScrollerPrimitive.Button
    ref={ref}
    className={cn(
      'absolute bottom-4 right-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border bg-background text-muted-foreground shadow-sm transition-opacity hover:bg-accent hover:text-foreground data-[active=false]:pointer-events-none data-[active=false]:opacity-0',
      className,
    )}
    {...props}
  >
    {children ?? <ArrowDown className="h-4 w-4" />}
  </MessageScrollerPrimitive.Button>
))
MessageScrollerButton.displayName = 'MessageScrollerButton'

export {
  MessageScrollerProvider,
  MessageScroller,
  MessageScrollerViewport,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerButton,
}
