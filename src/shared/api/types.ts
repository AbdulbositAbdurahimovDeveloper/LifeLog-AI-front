// Created by: Abdulbosit
export type FieldError = { field: string; message: string }

export type TokenDTO = { accessToken: string; refreshToken: string; expiresIn: number }

export type Role = 'USER' | 'ADMIN' | 'BLOCKED'
export type MealType = 'BREAKFAST' | 'LUNCH' | 'DINNER' | 'SNACK'
export type MealStatus = 'DRAFT' | 'SAVED' | 'CANCELLED' | 'DELETED'

export type Totals = { kcal: number; protein: number; fat: number; carbs: number }

export type Page<T> = {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export type ApiEnvelope<T> =
  | { success: true; data: T }
  | {
      success: false
      error: { status: number; code: string; message: string; fieldErrors?: FieldError[] }
    }
