import { Globe } from 'lucide-react'
import { siBehance, siDribbble, siFacebook, siGithub, siGitlab, siInstagram, siMedium, siStackoverflow, siTelegram, siTiktok, siWhatsapp, siX, siYoutube } from 'simple-icons'

const brands: Record<string, { path: string }> = {
  github: siGithub,
  gitlab: siGitlab,
  x: siX,
  twitter: siX,
  instagram: siInstagram,
  facebook: siFacebook,
  youtube: siYoutube,
  behance: siBehance,
  dribbble: siDribbble,
  medium: siMedium,
  stackoverflow: siStackoverflow,
  telegram: siTelegram,
  whatsapp: siWhatsapp,
  tiktok: siTiktok,
  // simple-icons ships no LinkedIn mark: a plain "in" glyph instead.
  linkedin: { path: 'M3 3h18v18H3zM7 10v7h2.2v-7zm1.1-3.6a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5M11 10v7h2.2v-3.7c0-1 .4-1.6 1.3-1.6s1.2.6 1.2 1.6V17H18v-4.3c0-2-1-2.9-2.5-2.9-1 0-1.6.5-1.9 1V10z' },
}

/** Icon picked from the platform name the owner typed ("GitHub", "Linked In"...); globe if unknown. */
export function BrandIcon({ platform, className = 'size-4' }: { platform: string; className?: string }) {
  const brand = brands[platform.toLowerCase().replace(/[^a-z]/g, '')]
  if (!brand) return <Globe className={className} />
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className} fillRule="evenodd">
      <path d={brand.path} />
    </svg>
  )
}
