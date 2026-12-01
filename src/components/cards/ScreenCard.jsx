import ContentCard from './ContentCard'
import CoverArt from '../ui/CoverArt'
import { categoryLabel } from '../../utils/catalog'

/** Poster card for movies, series, dramas, anime and documentaries. */
export default function ScreenCard({ item, ratio, rank, className }) {
  return (
    <ContentCard
      className={className}
      rank={rank}
      item={item}
      title={item.title}
      language={item.language}
      country={item.country}
      genre={item.genre}
      year={item.year}
      rating={item.rating}
      cover={
        <CoverArt
          title={item.title}
          creator={item.creator}
          tone={item.tone}
          motif={item.motif}
          language={item.language}
          image={item.image}
          label={categoryLabel(item.category)}
          ratio={ratio}
        />
      }
    />
  )
}
