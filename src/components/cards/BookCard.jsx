import ContentCard from './ContentCard'
import CoverArt from '../ui/CoverArt'
import { categoryLabel } from '../../utils/catalog'

/** Book card: cover with spine, author on the cover. */
export default function BookCard({ book, ratio, rank, className }) {
  return (
    <ContentCard
      className={className}
      rank={rank}
      item={book}
      title={book.title}
      language={book.language}
      country={book.country}
      genre={book.genre}
      year={book.year}
      rating={book.rating}
      cover={
        <CoverArt
          kind="book"
          title={book.title}
          creator={book.creator}
          tone={book.tone}
          motif={book.motif}
          language={book.language}
          image={book.image}
          label={categoryLabel(book.category)}
          ratio={ratio}
        />
      }
    />
  )
}
