// Created by: Abdulbosit
import { z } from 'zod'

const email = z.email("To'g'ri email kiriting").max(254)
const password = z
  .string()
  .min(8, "Parol kamida 8 ta belgi bo'lsin")
  .max(72, 'Parol 72 ta belgidan oshmasin')

export const loginSchema = z.object({ email, password: z.string().min(1, 'Parolni kiriting') })

export const registerSchema = z.object({
  email,
  password,
  firstName: z.string().max(100, 'Ism 100 ta belgidan oshmasin').optional(),
})

export const emailSchema = z.object({ email })

export const resetSchema = z.object({
  code: z.string().regex(/^\d{6}$/, 'Emaildagi 6 xonali kodni kiriting'),
  password,
})

export type LoginValues = z.infer<typeof loginSchema>
export type RegisterValues = z.infer<typeof registerSchema>
