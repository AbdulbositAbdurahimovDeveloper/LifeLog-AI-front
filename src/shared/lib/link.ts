// Created by: Abdulbosit

/** Xabardagi havola → ichki sahifa manzili. Boshqa saytga olib boradigan yoki bo'sh havola: null. */
export function internalPath(link: string | null | undefined): string | null {
  if (!link) return null
  try {
    const url = new URL(link, location.origin)
    return url.origin === location.origin ? url.pathname + url.search + url.hash : null
  } catch {
    return null
  }
}
