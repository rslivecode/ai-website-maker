import { twMerge } from 'tailwind-merge'

/** Join class names and resolve Tailwind conflicts (last one wins). */
export const cn = (...a) => twMerge(a.flat(Infinity).filter(Boolean).join(' '))
let n = 0
export const uid = (p = 'id') => `${p}-${++n}`
