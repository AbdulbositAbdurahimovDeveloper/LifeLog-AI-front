// Created by: Abdulbosit
import { z } from 'zod'

/** "79,5" va "79.5" ikkalasi ham qabul qilinadi. */
export const weightSchema = z.object({
  kg: z
    .string()
    .transform((s) => Number(s.replace(',', '.')))
    .pipe(
      z
        .number({ error: 'Vaznni kiriting' })
        .min(25, "Vazn 25 kg dan kam bo'lmasin")
        .max(300, 'Vazn 300 kg dan oshmasin'),
    ),
})
