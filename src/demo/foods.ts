// Created by: Abdulbosit
import type { MealItem } from '@/features/meals/api'

/** 100 g uchun qiymatlar; `portion` gramm aytilmaganda olinadi, `piece` bitta donaning og'irligi. */
export type Food = {
  name: string
  kcal: number
  protein: number
  fat: number
  carbs: number
  portion: number
  piece?: number
  words: string[]
}

const food = (
  name: string,
  [kcal, protein, fat, carbs]: [number, number, number, number],
  portion: number,
  words: string[],
  piece?: number,
): Food => ({ name, kcal, protein, fat, carbs, portion, words, piece })

export const FOODS = {
  egg: food('Qovurilgan tuxum', [196, 13.6, 14.8, 0.8], 110, ['tuxum'], 55),
  bread: food('Non', [264, 9, 1.2, 52], 60, ['non'], 60),
  tea: food('Shirin choy', [20, 0, 0, 5], 230, ['choy'], 230),
  oats: food("Suli bo'tqasi", [88, 3, 1.8, 15], 250, ['suli', "bo'tqa"]),
  banana: food('Banan', [89, 1.1, 0.3, 23], 120, ['banan'], 120),
  osh: food('Osh', [200, 7, 9, 23.5], 350, ['osh', 'palov']),
  achichuk: food('Achichuk', [33, 1, 0.2, 4.5], 150, ['achichuk', 'shakarob']),
  lagman: food("Lag'mon", [110, 6, 4, 13], 450, ["lag'mon", 'lagmon']),
  soup: food("Sho'rva", [62, 4.5, 3, 4.5], 400, ["sho'rva", 'shorva']),
  samsa: food('Somsa', [290, 9, 17, 25], 240, ['somsa'], 120),
  chicken: food("Tovuq ko'kragi", [165, 31, 3.6, 0], 180, ['tovuq']),
  buckwheat: food('Grechka', [110, 4, 1, 21], 220, ['grechka']),
  fish: food('Qovurilgan baliq', [190, 20, 11, 4], 200, ['baliq']),
  salad: food('Sabzavot salati', [55, 1.2, 3.5, 5], 200, ['salat']),
  manti: food('Manti', [210, 10, 10, 20], 300, ['manti'], 60),
  shashlik: food('Shashlik', [250, 22, 18, 1], 200, ['shashlik', 'kabob'], 100),
  apple: food('Olma', [52, 0.3, 0.2, 14], 180, ['olma'], 180),
  walnut: food("Yong'oq", [654, 15, 65, 14], 30, ["yong'oq"], 5),
} satisfies Record<string, Food>

export type Dish = [Food, number][]

/** Namuna rasmlar: fayl nomi -> AI "tanigan" taomlar. Kamera doim oshni ko'rsatadi. */
export const PHOTOS: Record<string, { title: string; dish: Dish }> = {
  osh: {
    title: 'Osh',
    dish: [
      [FOODS.osh, 350],
      [FOODS.achichuk, 150],
    ],
  },
  lagmon: { title: "Lag'mon", dish: [[FOODS.lagman, 450]] },
  somsa: { title: 'Somsa', dish: [[FOODS.samsa, 360]] },
  manti: { title: 'Manti', dish: [[FOODS.manti, 360]] },
  tovuq: {
    title: 'Tovuq va grechka',
    dish: [
      [FOODS.chicken, 180],
      [FOODS.buckwheat, 220],
    ],
  },
  baliq: {
    title: 'Baliq va salat',
    dish: [
      [FOODS.fish, 200],
      [FOODS.salad, 200],
    ],
  },
}
export const photoUrl = (name: string) => `/design-demos/food/${name}.jpg`

const plain = (s: string) => s.toLowerCase().replace(/[ʻʼ‘’`]/g, "'")

export function findFood(text: string): Food | undefined {
  const t = plain(text)
  return Object.values(FOODS).find((f) =>
    f.words.some((w) => new RegExp(`(^|[^a-z'])${w}`).test(t)),
  )
}

export type Parsed = { food: Food; grams: number; exact: boolean }

/** "2 ta olma va 300 g osh" -> taomlar. Ro'yxatda yo'q taomga o'rtacha qiymat qo'yiladi. */
export function parseMeal(text: string): Parsed[] {
  return text
    .split(/,|;|\+|\n|\sva\s|\sbilan\s/i)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 8)
    .map((part) => {
      const [, n = '', unit = ''] =
        /(\d+(?:[.,]\d+)?)\s*(kg|g|gr|gramm|ta|dona)?(?![a-z'])/i.exec(part) ?? []
      const amount = Number(n.replace(',', '.'))
      const label = part.replace(/\d+(?:[.,]\d+)?\s*(kg|gramm|gr|g|ta|dona)?(?![a-z'])/i, '').trim()
      const name = label ? label.charAt(0).toUpperCase() + label.slice(1) : 'Taom'
      const known: Food = findFood(part) ?? food(name.slice(0, 60), [150, 6, 6, 18], 200, [], 100)
      const weighed = /^(kg|g|gr|gramm)$/i.test(unit)
      const raw = weighed
        ? amount * (unit.toLowerCase() === 'kg' ? 1000 : 1)
        : amount > 0
          ? amount * (known.piece ?? known.portion)
          : known.portion
      return {
        food: known,
        grams: Math.min(5000, Math.max(1, Math.round(raw))),
        exact: amount > 0 && (weighed || known.piece !== undefined),
      }
    })
}

export const toItem = (f: Food, grams: number, position: number): MealItem => ({
  position,
  name: f.name,
  grams,
  gramsSource: 'AI',
  kcal: Math.round((f.kcal * grams) / 100),
  kcalPer100: f.kcal,
  proteinPer100: f.protein,
  fatPer100: f.fat,
  carbsPer100: f.carbs,
  confidence: 0.9,
  userCorrected: false,
})
