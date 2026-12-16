// Dashboard list sections; field names and rules mirror the API controllers.
const sort = { name: 'sort_order', label: 'Display order', type: 'number' }
const rich = (name, label = 'Description') => ({ name, label, type: 'rich' })

export const sections = {
  'social-links': {
    label: 'Social links',
    title: (i) => i.platform,
    subtitle: (i) => i.url,
    fields: [
      { name: 'platform', label: 'Platform (GitHub, LinkedIn...)', required: true },
      { name: 'url', label: 'Link', type: 'url', required: true },
      sort,
    ],
  },
  services: {
    label: 'Services',
    title: (i) => i.title,
    image: 'icon',
    fields: [{ name: 'title', label: 'Title', required: true }, rich('description'), { name: 'icon', label: 'Icon image', type: 'image' }, sort],
  },
  skills: {
    label: 'Skills',
    title: (i) => i.name,
    subtitle: (i) => [i.category, i.level != null && `${i.level}%`].filter(Boolean).join(' · '),
    fields: [
      { name: 'name', label: 'Skill', required: true },
      { name: 'category', label: 'Category (Backend, Tools...)' },
      { name: 'level', label: 'Level (0-100)', type: 'number' },
      sort,
    ],
  },
  projects: {
    label: 'Projects',
    title: (i) => i.title,
    subtitle: (i) => i.url,
    image: 'image',
    fields: [
      { name: 'title', label: 'Title', required: true },
      rich('description'),
      { name: 'url', label: 'Project link', type: 'url', required: true },
      { name: 'image', label: 'Image', type: 'image', required: true },
      { name: 'repo_url', label: 'Source code link', type: 'url' },
      sort,
    ],
  },
  experiences: {
    label: 'Experience',
    title: (i) => `${i.position} · ${i.company}`,
    subtitle: (i) => `${i.start_date} → ${i.end_date ?? 'present'}`,
    fields: [
      { name: 'company', label: 'Company', required: true },
      { name: 'position', label: 'Position', required: true },
      rich('description'),
      { name: 'start_date', label: 'Start date', type: 'date', required: true },
      { name: 'end_date', label: 'End date (empty = present)', type: 'date' },
      sort,
    ],
  },
  educations: {
    label: 'Education',
    title: (i) => `${i.degree} · ${i.institution}`,
    subtitle: (i) => `${i.start_date} → ${i.end_date ?? 'present'}`,
    fields: [
      { name: 'institution', label: 'Institution', required: true },
      { name: 'degree', label: 'Degree', required: true },
      rich('description'),
      { name: 'start_date', label: 'Start date', type: 'date', required: true },
      { name: 'end_date', label: 'End date (empty = present)', type: 'date' },
      sort,
    ],
  },
  testimonials: {
    label: 'Testimonials',
    title: (i) => i.client_name,
    subtitle: (i) => i.client_position,
    image: 'avatar',
    fields: [
      { name: 'client_name', label: 'Client name', required: true },
      { name: 'client_position', label: 'Client position' },
      rich('content', 'Testimonial'),
      { name: 'avatar', label: 'Client photo', type: 'image' },
      sort,
    ],
  },
}
