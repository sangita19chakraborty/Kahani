/** Join class names, ignoring falsy values. */
export const cn = (...classes) => classes.flat(Infinity).filter(Boolean).join(' ')
