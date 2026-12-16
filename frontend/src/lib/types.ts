export type Profile = {
  id: number
  full_name: string | null
  job_title: string | null
  headline: string | null
  about: string | null
  email: string | null
  phone: string | null
  address: string | null
  years_of_experience: number | null
  avatar_url: string | null
  cv_url: string | null
}
export type SocialLink = { id: number; platform: string; url: string; sort_order: number }
export type Service = { id: number; title: string; description: string | null; icon_url: string | null }
export type Skill = { id: number; name: string; category: string | null; level: number | null }
export type Project = { id: number; title: string; description: string | null; url: string; repo_url: string | null; image_url: string; clicks: number }
type Dated = { id: number; description: string | null; start_date: string; end_date: string | null }
export type Experience = Dated & { company: string; position: string }
export type Education = Dated & { institution: string; degree: string }
export type Testimonial = { id: number; client_name: string; client_position: string | null; content: string; avatar_url: string | null }

export type Portfolio = {
  profile: Profile
  social_links: SocialLink[]
  services: Service[]
  skills: Skill[]
  projects: Project[]
  experiences: Experience[]
  educations: Education[]
  testimonials: Testimonial[]
}

export type Message = { id: number; name: string; email: string; subject: string | null; body: string; read_at: string | null; created_at: string }
export type Paginated<T> = { data: T[]; current_page: number; last_page: number; total: number }
export type User = { id: number; name: string; email: string }

export type Stats = {
  views: { total: number; last_30_days: { date: string; views: number }[] }
  top_projects: { id: number; title: string; clicks: number }[]
  messages: { total: number; unread: number }
  counts: Record<'projects' | 'services' | 'skills' | 'experiences' | 'educations' | 'testimonials' | 'social_links', number>
}

/** Any dashboard record: an id plus its fields (and `*_url` for uploads). */
export type Item = { id: number } & Record<string, unknown>
