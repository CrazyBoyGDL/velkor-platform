import { fallbackCover } from '@/lib/fallbackCovers'
import Image from 'next/image'
import Link from 'next/link'
import {
  architectureReferenceHref,
  asAuthorityReferences,
  asDownloadableArtifacts,
  asStringArray,
  asTechnicalArticleBlocks,
  type AuthorityReference,
} from '@/lib/contentEngine'
import ArticleEngagementTracker from '@/components/ArticleEngagementTracker'
import TechnicalArticleBlocks from '@/components/TechnicalArticleBlocks'
import TrackedLink from '@/components/TrackedLink'
import { sanitizeCmsHtml } from '@/lib/sanitize'
import { mediaAsset, mediaGallery } from '@/lib/strapiMedia'
import type { RelatedPost, StrapiPostAttributes } from '@/lib/blogArticleData'

const TECHNICAL_CATEGORY_LABEL: Record<string, string> = {
  'identity-governance': 'Identidad y gobernanza',
  'network-infrastructure': 'Infraestructura de red',
  'endpoint-management': 'Gestión de endpoints',
  'security-operations': 'Operaciones de seguridad',
  'continuity-resilience': 'Continuidad',
  'cloud-modernization': 'Modernización cloud',
  'video-operations': 'Operaciones de video',
}

const TECHNICAL_LEVEL_LABEL: Record<string, string> = {
  executive: 'Ejecutivo',
  technical: 'Técnico',
  architecture: 'Arquitectura',
  governance: 'Gobernanza',
}

function formatDate(iso?: string | null): string {
  if (!iso) return 'Borrador sin publicar'
  try {
    return new Date(iso).toLocaleDateString('es-MX', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  } catch {
    return iso
  }
}

function ReferenceLink({ refItem }: { refItem: AuthorityReference }) {
  const href = refItem.href ?? (refItem.evidenceId ? `/framework/evidence#${refItem.evidenceId}` : null)
  const label = (
    <>
      <span style={{ color: '#7FA6D6' }}>→</span> {refItem.label}
    </>
  )

  if (!href) {
    return <span className="text-zinc-400 text-xs font-mono flex items-center gap-1">{label}</span>
  }

  if (href.startsWith('/')) {
    return (
      <Link href={href} className="text-zinc-500 hover:text-zinc-300 text-xs font-mono transition-colors flex items-center gap-1">
        {label}
      </Link>
    )
  }

  return (
    <a href={href} className="text-zinc-500 hover:text-zinc-300 text-xs font-mono transition-colors flex items-center gap-1" target="_blank" rel="noreferrer">
      {label}
    </a>
  )
}

// Índice del artículo: ids estables en los <h2> del HTML del CMS.
function slugifyHeading(text: string): string {
  return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/<[^>]+>/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60)
}

function withHeadingIds(html: string): { html: string; toc: Array<{ id: string; text: string }> } {
  const toc: Array<{ id: string; text: string }> = []
  const seen = new Set<string>()
  const out = html.replace(/<h2(\s[^>]*)?>([\s\S]*?)<\/h2>/g, (match, attrs = '', inner: string) => {
    if (/\sid=/.test(attrs)) return match
    const text = inner.replace(/<[^>]+>/g, '').trim()
    let id = slugifyHeading(text) || `seccion-${toc.length + 1}`
    while (seen.has(id)) id = `${id}-2`
    seen.add(id)
    toc.push({ id, text })
    return `<h2${attrs} id="${id}">${inner}</h2>`
  })
  return { html: out, toc }
}

export default function BlogArticleView({
  slug,
  post,
  related,
  isPreview = false,
}: {
  slug: string
  post: StrapiPostAttributes
  related: RelatedPost[]
  isPreview?: boolean
}) {
  const date = formatDate(post.publishedAt)
  const hex = post.hex || '#D29A4C'
  const cover = mediaAsset(post.coverImage, post.coverAlt || post.title) ?? fallbackCover(post.category, post.slug, post.title)
  const gallery = mediaGallery(post.gallery, post.title)
  const operationalTags = asStringArray(post.operationalTags)
  const relatedEvidence = asAuthorityReferences(post.relatedEvidence, 'evidence')
  const relatedCases = asAuthorityReferences(post.relatedCases, 'case-study')
  const relatedFrameworks = asAuthorityReferences(post.relatedFrameworks, 'framework')
  const architectureReferences = asAuthorityReferences(post.architectureReferences, 'architecture')
  const downloadableArtifacts = asDownloadableArtifacts(post.downloadableArtifact, post.downloadableArtifacts)
  const articleBlocks = asTechnicalArticleBlocks(post.articleBlocks)
  const architectureRef = architectureReferenceHref(post.architectureDiagram)
  const { html: safeContentHtml, toc } = withHeadingIds(post.content ? sanitizeCmsHtml(post.content) : '')
  const metadataItems = [
    post.technicalCategory ? TECHNICAL_CATEGORY_LABEL[post.technicalCategory] ?? post.technicalCategory : null,
    post.technicalLevel ? TECHNICAL_LEVEL_LABEL[post.technicalLevel] ?? post.technicalLevel : null,
    post.maturityLevel ? `Madurez ${post.maturityLevel}` : null,
    post.engagementType ? post.engagementType : null,
  ].filter((item): item is string => Boolean(item))
  const dynamicReferences: AuthorityReference[] = [
    ...relatedEvidence,
    ...relatedCases,
    ...relatedFrameworks,
    ...architectureReferences,
    ...(architectureRef ? [{ label: 'Diagrama de arquitectura asociado', href: architectureRef, relation: 'architecture' as const }] : []),
  ]

  return (
    <div className="min-h-screen py-16 px-4 sm:px-8">
      {!isPreview && (
        <ArticleEngagementTracker
          slug={slug}
          category={post.category}
          readTime={post.readTime ?? ''}
          technicalLevel={post.technicalLevel}
        />
      )}
      <article className="enterprise-article-shell page-container">
        {isPreview && (
          <div className="blog-preview-ribbon" role="status">
            <span>Vista previa editorial</span>
            <a href={`/api/blog-preview/exit?slug=${encodeURIComponent(slug)}`}>
              Salir de preview
            </a>
          </div>
        )}

        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-zinc-400 text-xs font-mono hover:text-zinc-400 transition-colors mb-10"
        >
          <svg viewBox="0 0 16 16" fill="currentColor" className="w-3 h-3">
            <path d="M3.828 7H14a1 1 0 110 2H3.828l2.829 2.828a1 1 0 11-1.414 1.414L1 9l-.707-.707L1 7.586 5.243 3.343A1 1 0 016.657 4.757L3.828 7z" />
          </svg>
          Volver al blog
        </Link>

        <header className="enterprise-article-hero mb-10" style={{ borderLeft: `3px solid ${hex}`, paddingLeft: '1.25rem' }}>
          <div className="flex items-center gap-3 mb-4">
            <span
              className="badge text-xs font-mono"
              style={{ color: hex, backgroundColor: hex + '20' }}
            >
              {post.category}
            </span>
            {post.readTime && (
              <span className="text-zinc-400 text-xs font-mono">{post.readTime} de lectura</span>
            )}
          </div>

          <h1 className="text-3xl sm:text-4xl font-semibold text-noc-white leading-tight mb-4">
            {post.title}
          </h1>

          {post.excerpt && (
            <p className="text-zinc-400 text-lg leading-relaxed mb-6">
              {post.excerpt}
            </p>
          )}

          {post.industryContext && (
            <p className="text-zinc-400 text-xs font-mono leading-relaxed mb-5">
              Contexto de industria: {post.industryContext}
            </p>
          )}

          <div className="text-zinc-400 text-xs font-mono">{date}</div>

          {(post.authorName || post.reviewedBy) && (
            <div className="article-trust-rail">
              {post.authorName && (
                <span>
                  <strong>Autor</strong>
                  {post.authorName}
                </span>
              )}
              {post.reviewedBy && (
                <span>
                  <strong>Validación</strong>
                  {post.reviewedBy}
                </span>
              )}
            </div>
          )}

          {(metadataItems.length > 0 || operationalTags.length > 0) && (
            <div className="mt-5 flex flex-wrap gap-2">
              {metadataItems.map(item => (
                <span key={item} className="text-xs font-mono text-zinc-400 px-2 py-0.5 rounded" style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.05)' }}>
                  {item}
                </span>
              ))}
              {operationalTags.slice(0, 6).map(tag => (
                <span key={tag} className="text-xs font-mono text-zinc-400 px-2 py-0.5 rounded" style={{ background: 'rgba(255,255,255,0.018)', border: '1px solid rgba(255,255,255,0.045)' }}>
                  {tag}
                </span>
              ))}
            </div>
          )}
        </header>

        {cover && (
          <figure className="enterprise-article-cover">
            <Image
              src={cover.url}
              alt={cover.alt}
              width={cover.width}
              height={cover.height}
              priority
              sizes="(max-width: 768px) 100vw, 1024px"
            />
            {(post.coverCaption || cover.caption) && (
              <figcaption>{post.coverCaption || cover.caption}</figcaption>
            )}
          </figure>
        )}

        <div className="article-layout">
          {toc.length >= 3 && (
            <nav className="article-toc" aria-label="Contenido del artículo">
              <p className="article-toc__title">En este artículo</p>
              <ol>
                {toc.map(item => (
                  <li key={item.id}><a href={`#${item.id}`}>{item.text}</a></li>
                ))}
              </ol>
            </nav>
          )}
          {safeContentHtml ? (
            <div
              className="blog-body"
              dangerouslySetInnerHTML={{ __html: safeContentHtml }}
            />
          ) : (
            <p className="text-zinc-400 text-sm italic">Contenido completo próximamente.</p>
          )}
        </div>

        <TechnicalArticleBlocks blocks={articleBlocks} />

        {gallery.length > 0 && (
          <section className="article-gallery" aria-label="Galería del artículo">
            <div className="label block mb-4">Evidencia visual</div>
            <div className="article-gallery-grid">
              {gallery.map((asset, index) => (
                <figure key={`${asset.url}-${index}`} className="article-gallery-item">
                  <Image
                    src={asset.url}
                    alt={asset.alt}
                    width={asset.width}
                    height={asset.height}
                    sizes="(max-width: 768px) 100vw, 48vw"
                  />
                  {asset.caption && <figcaption>{asset.caption}</figcaption>}
                </figure>
              ))}
            </div>
          </section>
        )}

        {(downloadableArtifacts.length > 0 || post.governanceNotes) && (
          <div className="my-10 p-5 rounded-xl" style={{ background: 'rgba(58,120,88,0.04)', border: '1px solid rgba(58,120,88,0.12)' }}>
            <div className="text-xs font-mono text-zinc-400 mb-2">ACTIVO OPERACIONAL</div>
            {downloadableArtifacts.map(artifact => (
              <div className="mb-3" key={artifact.title}>
                <div className="text-zinc-300 text-sm font-semibold">{artifact.title}</div>
                <p className="text-zinc-400 text-xs font-mono mt-1">
                  {artifact.gated ? 'Disponible bajo NDA o discovery técnico' : 'Artefacto disponible para descarga'}
                  {artifact.format ? ` · ${artifact.format.toUpperCase()}` : ''}
                </p>
              </div>
            ))}
            {post.governanceNotes && (
              <p className="text-zinc-500 text-xs leading-relaxed">{post.governanceNotes}</p>
            )}
          </div>
        )}

        <div
          className="my-12 card p-7"
          style={{ borderLeftColor: hex, borderLeftWidth: 3 }}
        >
          <div className="text-xs font-mono text-zinc-400 mb-2">IMPLEMENTACIÓN DISPONIBLE</div>
          <h3 className="text-noc-white font-bold text-base mb-2">
            Nuestros ingenieros lo implementan en tu infraestructura
          </h3>
          <p className="text-zinc-500 text-sm leading-relaxed mb-4">
            Si estás evaluando esto para tu empresa, podemos entregar un diagnóstico técnico con brechas identificadas, tecnologías recomendadas y costos reales — sin costo y en 24 h.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <TrackedLink href="/assessments" className="btn-amber px-6 py-2.5 text-sm"
              trackLabel={`Blog inline CTA — ${post.category}`}>
              Evaluación técnica →
            </TrackedLink>
            <TrackedLink href="/contacto" className="btn-ghost px-6 py-2.5 text-sm"
              trackLabel={`Blog contact CTA — ${post.category}`}>
              Hablar con un ingeniero
            </TrackedLink>
          </div>
        </div>

        <div className="my-10 p-5 rounded-xl" style={{ background: 'rgba(72,120,176,0.04)', border: '1px solid rgba(72,120,176,0.12)' }}>
          <div className="text-xs font-mono text-zinc-400 mb-2">REFERENCIAS TÉCNICAS</div>
          <div className="flex flex-wrap gap-3">
            {(dynamicReferences.length > 0 ? dynamicReferences : [
              { label: 'Biblioteca de evidencia operacional', href: '/framework/evidence', relation: 'evidence' as const },
              { label: 'Framework operacional de 8 etapas', href: '/framework/operational-framework', relation: 'framework' as const },
              { label: 'Narrativas de transformación', href: '/casos', relation: 'case-study' as const },
            ]).map(refItem => (
              <ReferenceLink key={`${refItem.relation}-${refItem.label}`} refItem={refItem} />
            ))}
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-12">
            <div className="label block mb-5">Artículos relacionados</div>
            <div className="grid sm:grid-cols-3 gap-4">
              {related.map(p => (
                <Link
                  key={p.slug}
                  href={`/blog/${p.slug}`}
                  className="card p-5 hover:border-zinc-600 transition-colors group block"
                  style={{ borderTopColor: p.hex, borderTopWidth: 2 }}
                >
                  <span
                    className="badge text-xs font-mono mb-3 inline-block"
                    style={{ color: p.hex, backgroundColor: p.hex + '20' }}
                  >
                    {p.category}
                  </span>
                  <h4 className="text-noc-white font-semibold text-sm leading-snug mb-2 group-hover:text-white transition-colors line-clamp-2">
                    {p.title}
                  </h4>
                  {p.readTime && (
                    <span className="text-zinc-400 text-xs font-mono">{p.readTime} de lectura</span>
                  )}
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="mt-12 pt-8 border-t border-surface-border flex items-center justify-between gap-4">
          <Link
            href="/blog"
            className="text-zinc-400 text-xs font-mono hover:text-zinc-400 transition-colors"
          >
            ← Más artículos
          </Link>
          <TrackedLink
            href="/assessments"
            className="btn-amber px-6 py-2.5 text-sm"
            trackLabel={`Blog footer CTA — ${post.category}`}
          >
            Solicitar diagnóstico →
          </TrackedLink>
        </div>
      </article>
    </div>
  )
}
