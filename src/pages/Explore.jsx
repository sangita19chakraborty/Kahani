import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Compass } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import MediaShelf from '../components/ui/MediaShelf'
import EmptyState from '../components/ui/EmptyState'
import Button from '../components/ui/Button'
import { Badge } from '../components/ui/Chip'
import { CATEGORIES } from '../data/categories'
import { CATALOG, countryFromSlug, languageFromSlug, countryMeta, languageMeta, getCountries, getLanguages } from '../utils/catalog'
import { slugify } from '../utils/slug'

/**
 * Dedicated page for one country (/country/:slug) or one language (/language/:slug):
 * a shelf per category (books, films, dramas…) plus links to related places/languages.
 */
export default function Explore({ mode }) {
  const { slug } = useParams()
  const isCountry = mode === 'country'
  const name = isCountry ? countryFromSlug(slug) : languageFromSlug(slug)

  if (!name) {
    return (
      <div className="page-container pt-16">
        <EmptyState
          icon={Compass}
          tone="peach"
          title={`We don’t have that ${mode} yet`}
          description="Head back to Discover to browse the places and languages we do cover."
          action={<Button to="/discover">Back to Discover</Button>}
        />
      </div>
    )
  }

  const meta = isCountry ? countryMeta(name) : languageMeta(name)
  const key = isCountry ? 'country' : 'language'
  const items = CATALOG.filter((i) => i[key] === name)
  const related = isCountry ? getLanguages(items) : getCountries(items)
  const groups = CATEGORIES.map((c) => ({ ...c, items: items.filter((i) => i.category === c.id).sort((a, b) => b.popularity - a.popularity) })).filter((g) => g.items.length)

  return (
    <>
      <PageHeader
        tone={meta.tone}
        eyebrow={isCountry ? 'Country' : 'Language'}
        title={
          <>
            {name} <span className="ml-2 text-cocoa-soft">{meta.native !== name ? meta.native : ''}</span>
          </>
        }
        subtitle={isCountry && meta.tagline ? meta.tagline : `${items.length} titles across ${groups.length} categories.`}
      >
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="blush" className="bg-paper/70">{items.length} titles</Badge>
          <span className="text-sm text-cocoa-soft">{isCountry ? 'Languages:' : 'Made in:'}</span>
          {related.map((r) => (
            <Link key={r} to={`/${isCountry ? 'language' : 'country'}/${slugify(r)}`} className="rounded-full bg-paper/80 px-3 py-1 text-sm font-medium text-cocoa hover:bg-paper">
              {r}
            </Link>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button to={`/discover?${key}=${encodeURIComponent(name)}`} variant="primary" size="sm">Filter in Discover</Button>
          <Button to="/discover" variant="outline" size="sm" icon={ArrowLeft}>All of Discover</Button>
        </div>
      </PageHeader>

      <div className="page-container space-y-14 pt-12">
        {groups.map((g) => (
          <MediaShelf
            key={g.id}
            eyebrow={`${g.items.length} ${g.items.length === 1 ? 'title' : 'titles'}`}
            title={g.label}
            items={g.items}
            seeAll={`/discover?${key}=${encodeURIComponent(name)}&category=${g.id}`}
          />
        ))}
      </div>
    </>
  )
}
