export interface CategoryIconOption {
  id: string
  label: string
  svg: string
}

const base = (content: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${content}</svg>`

export const CATEGORY_ICONS: CategoryIconOption[] = [
  {
    id: 'wallet',
    label: 'Wallet',
    svg: base(
      '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5h13A2.5 2.5 0 0 1 21 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 16.5z"/><path d="M3 9h18"/><circle cx="16.5" cy="14" r="1" fill="currentColor" stroke="none"/>'
    )
  },
  {
    id: 'salary',
    label: 'Salary',
    svg: base(
      '<path d="M12 3v18"/><path d="M16 7.5c0-1.9-1.8-3-4-3s-4 1.1-4 3 1.7 2.6 4 3 4 1.1 4 3-1.8 3-4 3-4-1.1-4-3"/>'
    )
  },
  {
    id: 'briefcase',
    label: 'Work',
    svg: base(
      '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5.5A1.5 1.5 0 0 1 9.5 4h5A1.5 1.5 0 0 1 16 5.5V7"/><path d="M3 12h18"/>'
    )
  },
  {
    id: 'gift',
    label: 'Gift',
    svg: base(
      '<path d="M20 12v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-8"/><path d="M2 8h20v4H2z"/><path d="M12 21V8"/><path d="M12 8c-1.7 0-4-1.3-4-3a2 2 0 0 1 4-1c.8.7 1.2 2.1 0 4Z"/><path d="M12 8c1.7 0 4-1.3 4-3a2 2 0 0 0-4-1c-.8.7-1.2 2.1 0 4Z"/>'
    )
  },
  {
    id: 'food',
    label: 'Food',
    svg: base(
      '<path d="M7 3v7"/><path d="M5 3v4a2 2 0 0 0 4 0V3"/><path d="M12 3v18"/><path d="M17 3v6a2 2 0 0 1-2 2h-1"/><path d="M17 21V3"/>'
    )
  },
  {
    id: 'transport',
    label: 'Transport',
    svg: base(
      '<path d="M5 16V7.5A2.5 2.5 0 0 1 7.5 5h9A2.5 2.5 0 0 1 19 7.5V16"/><path d="M3 16h18"/><path d="M7 16v2"/><path d="M17 16v2"/><circle cx="8.5" cy="12.5" r="1" fill="currentColor" stroke="none"/><circle cx="15.5" cy="12.5" r="1" fill="currentColor" stroke="none"/>'
    )
  },
  {
    id: 'home',
    label: 'Home',
    svg: base(
      '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-5h4v5"/>'
    )
  },
  {
    id: 'health',
    label: 'Health',
    svg: base(
      '<path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 5.6-7 10-7 10Z"/><path d="M9 11h6"/><path d="M12 8v6"/>'
    )
  },
  {
    id: 'entertainment',
    label: 'Fun',
    svg: base(
      '<path d="M4 8h10a2 2 0 0 1 2 2v1l4-2v8l-4-2v1a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2Z"/>'
    )
  },
  {
    id: 'shopping',
    label: 'Shopping',
    svg: base(
      '<path d="M6 8V6a6 6 0 1 1 12 0v2"/><path d="M3 8h18l-1 13H4L3 8Z"/><path d="M9 11a3 3 0 1 0 6 0"/>'
    )
  },
  {
    id: 'savings',
    label: 'Savings',
    svg: base(
      '<path d="M3 14c0-4 3.5-7 8.5-7 1.8 0 3.4.4 4.8 1.1L20 7l-1 3.2c.6.9 1 2 1 3.1 0 4-3.5 6.7-8.5 6.7-1.2 0-2.3-.2-3.3-.5L6 21v-2.2C4.2 17.8 3 16 3 14Z"/><path d="M7.5 13h.01"/><path d="M13 10h4"/>'
    )
  },
  {
    id: 'other',
    label: 'Other',
    svg: base(
      '<path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/><circle cx="7" cy="7" r="1" fill="currentColor" stroke="none"/><circle cx="7" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="7" cy="17" r="1" fill="currentColor" stroke="none"/>'
    )
  }
]

export const DEFAULT_CATEGORY_ICON: Record<string, string> = {
  Salary: 'salary',
  Freelance: 'briefcase',
  Gifts: 'gift',
  Other: 'other',
  Food: 'food',
  Transport: 'transport',
  Home: 'home',
  Entertainment: 'entertainment',
  Health: 'health'
}

export function getCategoryIcon(iconId: string | undefined) {
  return (
    CATEGORY_ICONS.find(icon => icon.id === iconId) ??
    CATEGORY_ICONS[CATEGORY_ICONS.length - 1]
  )
}
