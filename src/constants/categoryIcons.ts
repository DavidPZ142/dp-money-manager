export interface CategoryIconOption {
  id: string
  label: string
  svg: string
}

const base = (content: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${content}</svg>`

export const CATEGORY_ICONS: CategoryIconOption[] = [
  {
    id: 'wallet',
    label: 'Wallet',
    svg: base(
      '<path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h14a2 2 0 0 1 2 2v3"/><path d="M3 5v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3"/><path d="M21 12h-4a2 2 0 0 0 0 4h4v-4Z"/>'
    )
  },
  {
    id: 'salary',
    label: 'Salary',
    svg: base(
      '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>'
    )
  },
  {
    id: 'briefcase',
    label: 'Work',
    svg: base(
      '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><path d="M2 13h20"/><path d="M12 12v2"/>'
    )
  },
  {
    id: 'gift',
    label: 'Gift',
    svg: base(
      '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>'
    )
  },
  {
    id: 'food',
    label: 'Food',
    svg: base(
      '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>'
    )
  },
  {
    id: 'transport',
    label: 'Transport',
    svg: base(
      '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9L18 10l-2.3-4.6A2 2 0 0 0 13.9 4H10a2 2 0 0 0-1.8 1.1L6 10l-2.5 1.1C2.7 11.3 2 12.1 2 13v3c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>'
    )
  },
  {
    id: 'home',
    label: 'Home',
    svg: base(
      '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/><path d="M9 21v-7a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v7"/>'
    )
  },
  {
    id: 'health',
    label: 'Health',
    svg: base(
      '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M12 8v6"/><path d="M9 11h6"/>'
    )
  },
  {
    id: 'entertainment',
    label: 'Fun',
    svg: base(
      '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M7 4v16M17 4v16M2 8h5M2 16h5M17 8h5M17 16h5M2 12h20"/>'
    )
  },
  {
    id: 'shopping',
    label: 'Shopping',
    svg: base(
      '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>'
    )
  },
  {
    id: 'savings',
    label: 'Savings',
    svg: base(
      '<path d="M19 5c-1.5 0-2.8 1.4-3 2-3.5-1.5-11-.3-11 5 0 1.8 0 3 2 4.5V20h4v-2h3v2h4v-4c1-.5 1.7-1 2-2h2v-4h-2c0-1-.5-1.5-1-2V5Z"/><path d="M2 9.5a1 1 0 0 0 1 1h1"/><path d="M16 11h.01"/>'
    )
  },
  {
    id: 'other',
    label: 'Other',
    svg: base(
      '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>'
    )
  },

  {
    id: 'credit-card',
    label: 'Card',
    svg: base(
      '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/><path d="M6 15h4"/>'
    )
  },
  {
    id: 'bank',
    label: 'Bank',
    svg: base(
      '<path d="M3 21h18"/><path d="M3 10h18"/><path d="M5 6l7-3 7 3"/><path d="M4 10v11M20 10v11M8 14v3M12 14v3M16 14v3"/>'
    )
  },
  {
    id: 'investments',
    label: 'Investments',
    svg: base(
      '<path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/><path d="M15 9h4v4"/>'
    )
  },
  {
    id: 'crypto',
    label: 'Crypto',
    svg: base(
      '<circle cx="9" cy="9" r="6"/><path d="M15.1 10.4A6 6 0 1 1 10.4 15.1"/><path d="M9 6v6M7.5 7.5h2.2a1.3 1.3 0 0 1 0 2.6H7.5"/>'
    )
  },
  {
    id: 'taxes',
    label: 'Taxes',
    svg: base(
      '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="m9 15 6-6"/><circle cx="9.5" cy="9.5" r=".7" fill="currentColor"/><circle cx="14.5" cy="14.5" r=".7" fill="currentColor"/>'
    )
  },
  {
    id: 'debt',
    label: 'Debt',
    svg: base(
      '<path d="M12 3v18"/><path d="m16 7-4-4-4 4"/><path d="M3 12h18"/><path d="M6 12l-2 5h4l-2-5ZM18 12l-2 5h4l-2-5Z"/>'
    )
  },
  {
    id: 'transfer',
    label: 'Transfer',
    svg: base(
      '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>'
    )
  },
  {
    id: 'subscriptions',
    label: 'Subscriptions',
    svg: base(
      '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="m10 15 2 2 4-4"/>'
    )
  },

  {
    id: 'groceries',
    label: 'Groceries',
    svg: base(
      '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>'
    )
  },
  {
    id: 'coffee',
    label: 'Coffee',
    svg: base(
      '<path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><path d="M6 2v3M10 2v3M14 2v3"/>'
    )
  },
  {
    id: 'drinks',
    label: 'Drinks',
    svg: base(
      '<path d="M8 22h8"/><path d="M12 11v11"/><path d="m19 3-7 8-7-8Z"/><path d="M7.5 6h9"/>'
    )
  },
  {
    id: 'fast-food',
    label: 'Fast Food',
    svg: base(
      '<path d="M12 2 3 20l18-5L12 2Z"/><path d="M7.5 11.5c3 1 6 1.5 9.5 1"/><circle cx="11" cy="14" r=".7" fill="currentColor"/><circle cx="13.5" cy="10" r=".7" fill="currentColor"/>'
    )
  },

  {
    id: 'electricity',
    label: 'Electricity',
    svg: base('<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z"/>')
  },
  {
    id: 'water',
    label: 'Water',
    svg: base(
      '<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/><path d="M9.5 14.5a3 3 0 0 0 3 2.5"/>'
    )
  },
  {
    id: 'internet',
    label: 'Internet',
    svg: base(
      '<path d="M12 20h.01"/><path d="M2 8.82a15 15 0 0 1 20 0"/><path d="M5 12.859a10 10 0 0 1 14 0"/><path d="M8.5 16.429a5 5 0 0 1 7 0"/>'
    )
  },
  {
    id: 'phone',
    label: 'Phone',
    svg: base(
      '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M12 18h.01"/>'
    )
  },
  {
    id: 'furniture',
    label: 'Furniture',
    svg: base(
      '<path d="M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3"/><path d="M2 11v5a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v2H6v-2a2 2 0 0 0-4 0Z"/><path d="M4 18v2M20 18v2"/>'
    )
  },
  {
    id: 'maintenance',
    label: 'Repairs',
    svg: base(
      '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76Z"/>'
    )
  },

  {
    id: 'fuel',
    label: 'Fuel',
    svg: base(
      '<path d="M3 22h12"/><path d="M4 22V4a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v18"/><path d="M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 4 0v-7l-3-3"/><path d="M7 7h4v4H7Z"/>'
    )
  },
  {
    id: 'flight',
    label: 'Travel',
    svg: base(
      '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2Z"/>'
    )
  },
  {
    id: 'hotel',
    label: 'Lodging',
    svg: base(
      '<path d="M2 4v16"/><path d="M2 8h18a2 2 0 0 1 2 2v10"/><path d="M2 17h20"/><path d="M6 8v9"/>'
    )
  },
  {
    id: 'bike',
    label: 'Bike',
    svg: base(
      '<circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm-3 11.5V14l-3-3 4-3 2 3h2"/>'
    )
  },
  {
    id: 'public-transit',
    label: 'Transit',
    svg: base(
      '<rect x="4" y="3" width="16" height="16" rx="2"/><path d="M4 11h16"/><path d="M12 3v8"/><path d="m8 19-2 3M16 19l2 3"/><path d="M8 15h.01M16 15h.01"/>'
    )
  },

  {
    id: 'clothing',
    label: 'Clothing',
    svg: base(
      '<path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23Z"/>'
    )
  },
  {
    id: 'fitness',
    label: 'Fitness',
    svg: base(
      '<path d="M6.5 6.5h11v11h-11z" opacity="0"/><path d="m6.5 6.5 11 11"/><path d="m21 21-1-1M3 3l1 1"/><path d="m18 22 4-4M2 6l4-4"/><path d="m3 10 7-7M14 21l7-7"/>'
    )
  },
  {
    id: 'education',
    label: 'Education',
    svg: base(
      '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>'
    )
  },
  {
    id: 'books',
    label: 'Books',
    svg: base(
      '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>'
    )
  },
  {
    id: 'pets',
    label: 'Pets',
    svg: base(
      '<circle cx="11" cy="4" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="20" cy="16" r="2"/><path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z"/>'
    )
  },
  {
    id: 'beauty',
    label: 'Beauty',
    svg: base(
      '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z"/><path d="M5 3v4M3 5h4M19 17v4M17 19h4"/>'
    )
  },
  {
    id: 'tech',
    label: 'Tech',
    svg: base(
      '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/>'
    )
  },
  {
    id: 'gaming',
    label: 'Gaming',
    svg: base(
      '<path d="M6 11h4M8 9v4M15 12h.01M18 10h.01"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5Z"/>'
    )
  },
  {
    id: 'music',
    label: 'Music',
    svg: base(
      '<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>'
    )
  },
  {
    id: 'charity',
    label: 'Charity',
    svg: base(
      '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>'
    )
  },
  {
    id: 'family',
    label: 'Family',
    svg: base(
      '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'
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
  Health: 'health',
  Shopping: 'shopping',
  Savings: 'savings',
  Groceries: 'groceries',
  Subscriptions: 'subscriptions',
  Travel: 'flight',
  Education: 'education',
  Pets: 'pets'
}

export function getCategoryIcon(iconId: string | undefined) {
  return (
    CATEGORY_ICONS.find(icon => icon.id === iconId) ??
    CATEGORY_ICONS.find(icon => icon.id === 'other')!
  )
}
