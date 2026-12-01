import { cn } from '../../utils/cn'

/** Scrapbook-style columns: cards keep their natural heights, like pages pasted into a book. */
export default function Scrapbook({ children, className }) {
  return <div className={cn('columns-1 gap-6 sm:columns-2 xl:columns-3 [&>*]:mb-6', className)}>{children}</div>
}
