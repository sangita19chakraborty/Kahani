import BookCard from './BookCard'
import ScreenCard from './ScreenCard'

/** Picks the right card for a catalogue item. */
export default function MediaCard({ item, ...rest }) {
  return item.category === 'book' ? <BookCard book={item} {...rest} /> : <ScreenCard item={item} {...rest} />
}
