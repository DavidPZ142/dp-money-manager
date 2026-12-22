export interface ProfileIconOption {
  id: string
  label: string
  svg: string
}

const avatar = (content: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${content}</svg>`

export const DEFAULT_PROFILE_ICON = 'cool'

export const PROFILE_ICONS: ProfileIconOption[] = [
  {
    id: 'cool',
    label: 'Cool',
    svg: avatar(
      '<circle cx="12" cy="12" r="9.25" fill="currentColor" fill-opacity="0.1"/>' +
        '<path d="M5.5 9.5h5.25v2.35a2.1 2.1 0 0 1-2.1 2.1H7.6a2.1 2.1 0 0 1-2.1-2.1V9.5Z" fill="currentColor"/>' +
        '<path d="M13.25 9.5h5.25v2.35a2.1 2.1 0 0 1-2.1 2.1h-1.05a2.1 2.1 0 0 1-2.1-2.1V9.5Z" fill="currentColor"/>' +
        '<path d="M10.75 10.6h2.5"/>' +
        '<path d="M3.2 9.5h2.3M18.5 9.5h2.3"/>' +
        '<path d="M9.5 16.4c1.3 1 3.3 1 4.8-.3"/>'
    )
  },
  {
    id: 'wink',
    label: 'Wink',
    svg: avatar(
      '<circle cx="12" cy="12" r="9.25" fill="currentColor" fill-opacity="0.1"/>' +
        '<circle cx="8.75" cy="10" r="1.15" fill="currentColor" stroke="none"/>' +
        '<path d="M13.75 10.2c.6-.9 1.9-.9 2.5 0"/>' +
        '<path d="M8.5 14.4c1 2 5.2 2 6.8-.4"/>' +
        '<path d="M15.4 13.7l.9 1.1"/>'
    )
  },
  {
    id: 'cat',
    label: 'Cat',
    svg: avatar(
      '<path d="M5 10.5 4.2 4.5l4.9 3a8.8 8.8 0 0 1 5.8 0l4.9-3-.8 6a8.2 8.2 0 0 1-7 10.25A8.2 8.2 0 0 1 5 10.5Z" fill="currentColor" fill-opacity="0.12"/>' +
        '<circle cx="9.2" cy="12.2" r="1" fill="currentColor" stroke="none"/>' +
        '<circle cx="14.8" cy="12.2" r="1" fill="currentColor" stroke="none"/>' +
        '<path d="M11.1 14.6h1.8l-.9 1-.9-1Z" fill="currentColor"/>' +
        '<path d="M12 15.6c-.4.9-1.4 1.3-2.2.9M12 15.6c.4.9 1.4 1.3 2.2.9"/>' +
        '<path d="M3.2 13.4l3 .5M3.6 15.8l2.8-.2M20.8 13.4l-3 .5M20.4 15.8l-2.8-.2"/>'
    )
  },
  {
    id: 'dog',
    label: 'Pup',
    svg: avatar(
      '<path d="M6.5 8.5c-2.6.6-3.7 3.7-2.6 6.2.5 1.1 1.7 1.3 2.5.4" fill="currentColor" fill-opacity="0.16"/>' +
        '<path d="M17.5 8.5c2.6.6 3.7 3.7 2.6 6.2-.5 1.1-1.7 1.3-2.5.4" fill="currentColor" fill-opacity="0.16"/>' +
        '<circle cx="12" cy="12.2" r="6.8" fill="currentColor" fill-opacity="0.1"/>' +
        '<circle cx="9.5" cy="11.2" r="1" fill="currentColor" stroke="none"/>' +
        '<circle cx="14.5" cy="11.2" r="1" fill="currentColor" stroke="none"/>' +
        '<ellipse cx="12" cy="14" rx="1.6" ry="1.15" fill="currentColor"/>' +
        '<path d="M12 15.1v1.4"/>' +
        '<path d="M10.4 16.5c.8.8 2.4.8 3.2 0"/>'
    )
  },
  {
    id: 'fox',
    label: 'Fox',
    svg: avatar(
      '<path d="M4.5 4.2 8.5 8h7l4-3.8-.7 7.9c-.4 4.1-3.3 7.2-6.8 8.3-3.5-1.1-6.4-4.2-6.8-8.3L4.5 4.2Z" fill="currentColor" fill-opacity="0.12"/>' +
        '<path d="M5.6 12.2c2.2 0 4.3 1.4 6.4 4.2 2.1-2.8 4.2-4.2 6.4-4.2" stroke-opacity="0.55"/>' +
        '<circle cx="9.4" cy="11.4" r="1" fill="currentColor" stroke="none"/>' +
        '<circle cx="14.6" cy="11.4" r="1" fill="currentColor" stroke="none"/>' +
        '<circle cx="12" cy="16.4" r="1.25" fill="currentColor" stroke="none"/>'
    )
  },
  {
    id: 'frog',
    label: 'Frog',
    svg: avatar(
      '<circle cx="8" cy="7.5" r="2.75" fill="currentColor" fill-opacity="0.14"/>' +
        '<circle cx="16" cy="7.5" r="2.75" fill="currentColor" fill-opacity="0.14"/>' +
        '<path d="M4.2 13.8c0-3.3 3.5-5.3 7.8-5.3s7.8 2 7.8 5.3-3.5 5.9-7.8 5.9-7.8-2.6-7.8-5.9Z" fill="currentColor" fill-opacity="0.12"/>' +
        '<circle cx="8" cy="7.4" r="1" fill="currentColor" stroke="none"/>' +
        '<circle cx="16" cy="7.4" r="1" fill="currentColor" stroke="none"/>' +
        '<path d="M8.5 14.5c1.6 1.7 5.4 1.7 7 0"/>' +
        '<path d="M10.4 12.2h.01M13.6 12.2h.01"/>'
    )
  },
  {
    id: 'alien',
    label: 'Alien',
    svg: avatar(
      '<path d="M12 2.8c-4.8 0-8.2 3.5-8.2 7.9 0 4.6 4.4 9.5 8.2 10.5 3.8-1 8.2-5.9 8.2-10.5 0-4.4-3.4-7.9-8.2-7.9Z" fill="currentColor" fill-opacity="0.12"/>' +
        '<ellipse cx="8.6" cy="11.8" rx="2.1" ry="2.8" transform="rotate(-24 8.6 11.8)" fill="currentColor"/>' +
        '<ellipse cx="15.4" cy="11.8" rx="2.1" ry="2.8" transform="rotate(24 15.4 11.8)" fill="currentColor"/>' +
        '<path d="M10 16.8c1.2.7 2.8.7 4 0"/>'
    )
  },
  {
    id: 'robot',
    label: 'Bot',
    svg: avatar(
      '<path d="M12 3.5v3"/>' +
        '<circle cx="12" cy="2.8" r="1.2" fill="currentColor"/>' +
        '<rect x="4.5" y="6.8" width="15" height="12.2" rx="3.4" fill="currentColor" fill-opacity="0.12"/>' +
        '<path d="M2.2 11.5v3M21.8 11.5v3"/>' +
        '<circle cx="9.2" cy="12" r="1.4" fill="currentColor" stroke="none"/>' +
        '<circle cx="14.8" cy="12" r="1.4" fill="currentColor" stroke="none"/>' +
        '<path d="M8.8 15.8h6.4"/>' +
        '<path d="M10.9 15.8v-.01M13.1 15.8v-.01"/>'
    )
  },
  {
    id: 'ghost',
    label: 'Ghost',
    svg: avatar(
      '<path d="M5.2 19.6V11a6.8 6.8 0 0 1 13.6 0v8.6l-2.3-1.8-2.2 1.8-2.3-1.8-2.3 1.8-2.2-1.8-2.3 1.8Z" fill="currentColor" fill-opacity="0.12"/>' +
        '<circle cx="9.6" cy="11" r="1.2" fill="currentColor" stroke="none"/>' +
        '<circle cx="14.4" cy="11" r="1.2" fill="currentColor" stroke="none"/>' +
        '<circle cx="12" cy="14.4" r="1.25" fill="currentColor" fill-opacity="0.25"/>'
    )
  },
  {
    id: 'ninja',
    label: 'Ninja',
    svg: avatar(
      '<circle cx="12" cy="12" r="8.8" fill="currentColor" fill-opacity="0.1"/>' +
        '<path d="M3.4 9.2h17.2v4.6H3.4Z" fill="currentColor"/>' +
        '<path d="M18.6 10.6c1.6-.6 2.8-.2 3.3.7M18.4 12.6c1.4.4 2.3 1.2 2.7 2.2"/>' +
        '<path d="M7.6 11.4l2.1.4M16.4 11.4l-2.1.4" stroke="var(--mm-surface, #fff)" stroke-width="1.6"/>'
    )
  },
  {
    id: 'astronaut',
    label: 'Astro',
    svg: avatar(
      '<circle cx="12" cy="11.5" r="8" fill="currentColor" fill-opacity="0.1"/>' +
        '<rect x="6.5" y="7.8" width="11" height="7" rx="3.4" fill="currentColor" fill-opacity="0.22"/>' +
        '<path d="M9 10.2c.7-.6 1.8-.9 2.9-.9" stroke-width="1.4"/>' +
        '<path d="M5.5 20c1.4-2.2 3.8-3.4 6.5-3.4s5.1 1.2 6.5 3.4"/>' +
        '<path d="M19.8 5.2v2.4M18.6 6.4H21"/>'
    )
  },
  {
    id: 'wizard',
    label: 'Wizard',
    svg: avatar(
      '<path d="M4.2 15.8h15.6" stroke-width="1.9"/>' +
        '<path d="M6.4 15.8 11.5 3.6c.4-.9 1.6-.6 1.7.4l.4 2.8 3.2 2.1-1.3 6.9Z" fill="currentColor" fill-opacity="0.14"/>' +
        '<path d="M9.6 11.2 10.4 12l1.6-1.6"/>' +
        '<path d="M6 18.4c1.6 1.5 3.7 2.2 6 2.2s4.4-.7 6-2.2"/>' +
        '<circle cx="18.8" cy="5.2" r="1" fill="currentColor" stroke="none"/>'
    )
  },
  {
    id: 'crown',
    label: 'Royalty',
    svg: avatar(
      '<path d="M3.5 17.5 2.8 7.8l4.8 4 4.4-6.3 4.4 6.3 4.8-4-.7 9.7H3.5Z" fill="currentColor" fill-opacity="0.16"/>' +
        '<path d="M4.2 20h15.6"/>' +
        '<circle cx="12" cy="14.2" r="1.2" fill="currentColor" stroke="none"/>' +
        '<circle cx="7.8" cy="15" r=".9" fill="currentColor" stroke="none"/>' +
        '<circle cx="16.2" cy="15" r=".9" fill="currentColor" stroke="none"/>'
    )
  },
  {
    id: 'skull',
    label: 'Skull',
    svg: avatar(
      '<path d="M12 3.2c-4.7 0-8 3.3-8 7.5 0 2.7 1.4 4.8 3.5 6V19a1.8 1.8 0 0 0 1.8 1.8h5.4a1.8 1.8 0 0 0 1.8-1.8v-2.3c2.1-1.2 3.5-3.3 3.5-6 0-4.2-3.3-7.5-8-7.5Z" fill="currentColor" fill-opacity="0.12"/>' +
        '<circle cx="9" cy="11.2" r="1.9" fill="currentColor"/>' +
        '<circle cx="15" cy="11.2" r="1.9" fill="currentColor"/>' +
        '<path d="M12 13.8l-.9 1.6h1.8L12 13.8Z" fill="currentColor" stroke="none"/>' +
        '<path d="M10 20.6v-2.2M12 20.6v-2.2M14 20.6v-2.2"/>'
    )
  },
  {
    id: 'flame',
    label: 'Flame',
    svg: avatar(
      '<path d="M12.2 2.5c.8 3.4-1 5.6-2.5 7.2-.9-.8-1.4-2-1.4-3.3C6.1 8.5 5 11.2 5 13.8a7 7 0 0 0 14 0c0-4.7-3.4-7.8-6.8-11.3Z" fill="currentColor" fill-opacity="0.14"/>' +
        '<path d="M12.3 11.6c1.5 1.3 2.5 2.7 2.5 4.2a2.8 2.8 0 1 1-5.6 0c0-1.1.5-2.1 1.4-2.9" fill="currentColor" fill-opacity="0.24"/>'
    )
  },
  {
    id: 'rocket',
    label: 'Rocket',
    svg: avatar(
      '<path d="M14.5 3.6c3.2-.4 5.5 1.9 5.1 5.1-.5 3.8-3.6 7-7.2 8.7l-5.8-5.8c1.7-3.6 4.9-6.7 7.9-8Z" fill="currentColor" fill-opacity="0.14"/>' +
        '<circle cx="13.8" cy="10.2" r="1.8" fill="currentColor" fill-opacity="0.25"/>' +
        '<path d="M6.6 11.6 3.5 12.2l2.1 2.4M12.4 17.4l-.6 3.1-2.4-2.1"/>' +
        '<path d="M5.4 18.6c-.8.8-1.6 1.2-2.4 1.4.2-.8.6-1.6 1.4-2.4"/>'
    )
  },
  {
    id: 'cactus',
    label: 'Cactus',
    svg: avatar(
      '<path d="M9.5 19.5v-13a2.5 2.5 0 0 1 5 0v13" fill="currentColor" fill-opacity="0.14"/>' +
        '<path d="M9.5 14H7.3a2 2 0 0 1-2-2V9.8a1.4 1.4 0 0 1 2.8 0v1.4h1.4"/>' +
        '<path d="M14.5 12.2h1.4v-1.8a1.4 1.4 0 0 1 2.8 0v2.6a2 2 0 0 1-2 2h-2.2"/>' +
        '<path d="M6.2 19.5h11.6"/>' +
        '<path d="M11 7.4h.01M13.2 9.4h.01M11 11.8h.01M13.2 14.5h.01"/>'
    )
  },
  {
    id: 'dino',
    label: 'Dino',
    svg: avatar(
      '<path d="M5.5 20v-4.2c0-1.6.6-2.9 1.6-3.9V7.5a3.5 3.5 0 0 1 3.5-3.5h5.2a3.2 3.2 0 0 1 3.2 3.2V9a2.8 2.8 0 0 1-2.8 2.8H12.5v2.2h2.2a1.6 1.6 0 0 1 0 3.2h-2.2V20" fill="currentColor" fill-opacity="0.14"/>' +
        '<circle cx="13.2" cy="7.5" r="1" fill="currentColor" stroke="none"/>' +
        '<path d="M16.2 10.2h2.4"/>' +
        '<path d="M4.2 14.2 5.6 15.6M4.2 11.2 5.6 12.4"/>'
    )
  }
]

export function isValidProfileIcon(iconId: unknown): iconId is string {
  return (
    typeof iconId === 'string' && PROFILE_ICONS.some(icon => icon.id === iconId)
  )
}

export function getProfileIcon(iconId: string | undefined) {
  return (
    PROFILE_ICONS.find(icon => icon.id === iconId) ??
    PROFILE_ICONS.find(icon => icon.id === DEFAULT_PROFILE_ICON)!
  )
}
