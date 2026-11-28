import Image, { type StaticImageData } from 'next/image'

// Wide photo banner for inner pages (Unsplash License; see docs/PHOTO_CREDITS.md).
export default function PagePhoto({ src, alt, priority = false }: { src: StaticImageData; alt: string; priority?: boolean }) {
  return (
    <figure className="page-photo">
      <Image src={src} alt={alt} placeholder="blur" priority={priority} sizes="(min-width: 1280px) 1200px, 100vw" className="page-photo__img" />
    </figure>
  )
}
