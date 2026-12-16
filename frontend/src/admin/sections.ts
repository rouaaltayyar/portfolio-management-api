import { Briefcase, Code2, GraduationCap, Layers, Link2, MessageSquareQuote, Sparkles, type LucideIcon } from 'lucide-react'
import type { Key } from '../lib/i18n'
import type { Item } from '../lib/types'
import type { FieldDef } from './fields'

// Dashboard list sections; field names and rules mirror the API controllers.
const sort: FieldDef = { name: 'sort_order', type: 'number', hint: 'hint.sort_order' }
const rich = (name: string): FieldDef => ({ name, type: 'rich' })

export type SectionConfig = {
  icon: LucideIcon
  title: (i: Item) => string
  subtitle?: (i: Item) => string
  image?: string
  fields: FieldDef[]
}

const s = (v: unknown) => (v == null ? '' : String(v))

export const sections: Record<string, SectionConfig> = {
  projects: {
    icon: Layers,
    title: (i) => s(i.title),
    subtitle: (i) => s(i.url),
    image: 'image',
    fields: [
      { name: 'title', required: true, wide: true },
      rich('description'),
      { name: 'url', type: 'url', label: 'field.project_url', required: true },
      { name: 'repo_url', type: 'url' },
      { name: 'image', type: 'image', required: true },
      sort,
    ],
  },
  services: {
    icon: Sparkles,
    title: (i) => s(i.title),
    image: 'icon',
    fields: [{ name: 'title', required: true, wide: true }, rich('description'), { name: 'icon', type: 'image' }, sort],
  },
  skills: {
    icon: Code2,
    title: (i) => s(i.name),
    subtitle: (i) => [i.category, i.level != null && `${i.level}%`].filter(Boolean).join(' · '),
    fields: [
      { name: 'name', required: true },
      { name: 'category', hint: 'hint.category' },
      { name: 'level', type: 'number', hint: 'hint.level' },
      sort,
    ],
  },
  experiences: {
    icon: Briefcase,
    title: (i) => `${s(i.position)} · ${s(i.company)}`,
    subtitle: (i) => `${s(i.start_date)} → ${s(i.end_date) || '…'}`,
    fields: [
      { name: 'position', required: true },
      { name: 'company', required: true },
      { name: 'start_date', type: 'date', required: true },
      { name: 'end_date', type: 'date', hint: 'hint.end_date' },
      rich('description'),
      sort,
    ],
  },
  educations: {
    icon: GraduationCap,
    title: (i) => `${s(i.degree)} · ${s(i.institution)}`,
    subtitle: (i) => `${s(i.start_date)} → ${s(i.end_date) || '…'}`,
    fields: [
      { name: 'degree', required: true },
      { name: 'institution', required: true },
      { name: 'start_date', type: 'date', required: true },
      { name: 'end_date', type: 'date', hint: 'hint.end_date' },
      rich('description'),
      sort,
    ],
  },
  testimonials: {
    icon: MessageSquareQuote,
    title: (i) => s(i.client_name),
    subtitle: (i) => s(i.client_position),
    image: 'avatar',
    fields: [{ name: 'client_name', required: true }, { name: 'client_position' }, rich('content'), { name: 'avatar', type: 'image' }, sort],
  },
  'social-links': {
    icon: Link2,
    title: (i) => s(i.platform),
    subtitle: (i) => s(i.url),
    fields: [{ name: 'platform', required: true, hint: 'hint.platform' }, { name: 'url', type: 'url', required: true }, sort],
  },
}

export const sectionLabel = (slug: string) => `section.${slug}` as Key
export const sectionDesc = (slug: string) => `section.${slug}.desc` as Key
