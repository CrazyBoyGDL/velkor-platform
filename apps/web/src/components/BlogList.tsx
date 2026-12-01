'use client'

import { fallbackCover } from '@/lib/fallbackCovers'
import Image from 'next/image'
import Link from 'next/link'
import { m } from 'framer-motion'
import { reveal as fadeUp } from '@/lib/motion'
import type { DownloadableArtifact, EngagementType, MaturityLevel, TechnicalCategory, TechnicalLevel } from '@/lib/contentEngine'
import type { MediaAsset } from '@/lib/strapiMedia'

const coverOf = (p: { coverImage?: MediaAsset | null; category: string; slug: string; title: string }): MediaAsset =>
  p.coverImage ?? fallbackCover(p.category, p.slug, p.title)

export type BlogPost = {
  slug: string
  title: string
  excerpt: string
  category: string
  date: string
  readTime: string
  hex: string
  coverImage?: MediaAsset | null
  coverCaption?: string | null
  authorName?: string | null
  reviewedBy?: string | null
  tags?: string[]
  technicalCategory?: TechnicalCategory | string
  technicalLevel?: TechnicalLevel | string
  operationalTags?: string[]
  maturityLevel?: MaturityLevel | string
  engagementType?: EngagementType | string
  relatedEvidence?: string[]
  relatedCases?: string[]
  relatedFrameworks?: string[]
  downloadableArtifact?: DownloadableArtifact | null
  governanceNotes?: string | null
  architectureRef?: string | null
}

const LEVEL_LABEL: Record<string, string> = {
  executive: 'Ejecutivo',
  technical: 'Técnico',
  architecture: 'Arquitectura',
  governance: 'Gobernanza',
}

const CATEGORY_LABEL: Record<string, string> = {
  'identity-governance': 'Identidad',
  'network-infrastructure': 'Red',
  'endpoint-management': 'Endpoints',
  'security-operations': 'SecOps',
  'continuity-resilience': 'Continuidad',
  'cloud-modernization': 'Cloud',
  'video-operations': 'Video',
}

function displayTags(post: BlogPost): string[] {
  const tags = post.operationalTags?.length ? post.operationalTags : post.tags
  return tags?.filter(Boolean) ?? []
}

function MetadataStrip({ post, compact = false }: { post: BlogPost; compact?: boolean }) {
  const items = [
    post.technicalCategory ? CATEGORY_LABEL[post.technicalCategory] ?? post.technicalCategory : null,
    post.technicalLevel ? LEVEL_LABEL[post.technicalLevel] ?? post.technicalLevel : null,
    post.maturityLevel ? `Madurez ${post.maturityLevel}` : null,
    post.engagementType ? post.engagementType : null,
  ].filter((item): item is string => Boolean(item))

  if (!items.length && !post.downloadableArtifact) return null

  return (
    <div className={`flex flex-wrap items-center gap-2 ${compact ? 'mb-3' : 'mb-4'}`}>
      {items.slice(0, compact ? 2 : 4).map(item => (
        <span key={item} className="font-mono text-xs text-zinc-400 px-2 py-0.5 rounded" style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.05)' }}>
          {item}
        </span>
      ))}
      {post.downloadableArtifact && (
        <span className="font-mono text-xs text-[#5FB08A] px-2 py-0.5 rounded" style={{ background: 'rgba(58,120,88,0.08)', border: '1px solid rgba(58,120,88,0.18)' }}>
          Artefacto {post.downloadableArtifact.gated ? 'bajo NDA' : 'disponible'}
        </span>
      )}
    </div>
  )
}

export default function BlogList({ posts }: { posts: BlogPost[] }) {
  const [featured, ...rest] = posts
  const briefs = rest.slice(0, 5)

  if (!featured) return (
    <p className="text-zinc-400 text-sm text-center py-12">No hay artículos publicados aún.</p>
  )

  return (
    <>
      <Link href={`/blog/${featured.slug}`} className="block group mb-6">
        <m.article
          {...fadeUp(0.08)}
          className="intelligence-brief-featured p-0 overflow-hidden transition-all duration-300 cursor-pointer"
          style={{ borderLeftColor: featured.hex, borderLeftWidth: 3 }}
        >
          {coverOf(featured) && (
            <div className="intelligence-brief-media">
              <Image
                src={coverOf(featured).url}
                alt={coverOf(featured).alt}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 960px"
              />
              <div className="intelligence-brief-media-signal" aria-hidden="true" />
            </div>
          )}
          <div className="p-8">
            <div className="flex items-center gap-3 mb-5">
              <span className="badge text-xs" style={{ color: featured.hex, backgroundColor: featured.hex + '20' }}>
                {featured.category}
              </span>
              <span className="label text-xs text-zinc-400">ARTÍCULO DESTACADO</span>
            </div>
            <h2 className="text-noc-white font-semibold text-2xl sm:text-3xl mb-4 leading-tight group-hover:text-amber transition-colors">
              {featured.title}
            </h2>
            <p className="text-zinc-400 text-sm leading-relaxed mb-5 max-w-2xl">
              {featured.excerpt.slice(0, 160)}…
            </p>
            <MetadataStrip post={featured} />
            {featured.architectureRef && (
              <div className="mb-4">
                <span className="text-zinc-400 text-xs font-mono">
                  <span style={{ color: featured.hex }}>→</span> Referencia de arquitectura vinculada
                </span>
              </div>
            )}
            {(featured.authorName || featured.reviewedBy) && (
              <div className="intelligence-brief-trust">
                {featured.authorName && <span>Por {featured.authorName}</span>}
                {featured.reviewedBy && <span>Revisión técnica: {featured.reviewedBy}</span>}
              </div>
            )}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-zinc-400 text-xs font-mono">
                <span>{featured.date}</span>
                <span>·</span>
                <span>{featured.readTime} de lectura</span>
              </div>
              <span className="text-xs font-mono opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: featured.hex }}>
                LEER ARTÍCULO →
              </span>
            </div>
          </div>
        </m.article>
      </Link>

      <div className="grid gap-3 mb-10">
        {briefs.map((post, i) => {
          const { slug, title, category, date, readTime, hex, architectureRef } = post
          const tags = displayTags(post)

          return (
          <Link key={slug} href={`/blog/${slug}`} className="group">
            <m.article
              {...fadeUp(i * 0.010)}
              className="intelligence-brief-row hover:border-zinc-700 transition-all duration-300 cursor-pointer"
              style={{ borderLeftColor: hex }}
            >
              <div>
                <span className="label text-xs">{category} · {readTime}</span>
                <h2>{title}</h2>
              </div>
              {coverOf(post) && (
                <div className="intelligence-brief-row-thumb" aria-hidden="true">
                  <Image
                    src={coverOf(post).url}
                    alt=""
                    fill
                    sizes="96px"
                  />
                </div>
              )}
              <div className="intelligence-brief-meta">
                {architectureRef && <span style={{ color: hex }}>arquitectura vinculada</span>}
                {tags.slice(0, 2).map(tag => <span key={tag}>{tag.replace(/-/g, ' ')}</span>)}
                <span>{date}</span>
              </div>
            </m.article>
          </Link>
          )
        })}
      </div>
    </>
  )
}
