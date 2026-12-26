// Created by: Abdulbosit
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { SectionCard } from '@/features/profile/components/SectionCard'
import { ApiError } from '@/shared/api/client'
import { errorMessage } from '@/shared/api/errors'
import { Button, Input } from '@/shared/ui'
import type { AdminUserDetail, UserPatch } from '../../api'
import { useUpdateUser } from '../../hooks'
import { KV } from './KV'

const schema = z.object({
  firstName: z.string().trim().max(100, '100 ta belgidan oshmasin'),
  lastName: z.string().trim().max(100, '100 ta belgidan oshmasin'),
  username: z.string().trim().max(100, '100 ta belgidan oshmasin'),
  email: z.union([z.literal(''), z.email("To'g'ri email kiriting").max(254)]),
})
type Values = z.infer<typeof schema>
const FIELDS = ['firstName', 'lastName', 'username', 'email'] as const

const initial = (u: AdminUserDetail): Values => ({
  firstName: u.firstName ?? '',
  lastName: u.lastName ?? '',
  username: u.username ?? '',
  email: u.email ?? '',
})

/** Asosiy ma'lumot: ism, familiya, username, email. */
export function BasicCard({ user }: { user: AdminUserDetail }) {
  const update = useUpdateUser(user.id)
  const fromTelegram = Boolean(user.telegramId)
  const [editing, setEditing] = useState(false)
  const [error, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: initial(user) })

  const open = () => {
    reset(initial(user))
    setFormError(null)
    setEditing(true)
  }

  const onSubmit = handleSubmit(async (v) => {
    setFormError(null)
    const was = initial(user)
    if (!v.firstName && was.firstName) {
      setError('firstName', { message: "Ism bo'sh bo'lmasin" })
      return
    }
    const patch: UserPatch = {}
    if (v.firstName && v.firstName !== was.firstName) patch.firstName = v.firstName
    if (v.lastName !== was.lastName) patch.lastName = v.lastName
    if (!fromTelegram && v.username !== was.username) patch.username = v.username
    if (v.email && v.email.toLowerCase() !== was.email) patch.email = v.email
    if (Object.keys(patch).length === 0) return setEditing(false)
    try {
      await update.mutateAsync(patch)
      setEditing(false)
    } catch (e) {
      if (e instanceof ApiError && e.fieldErrors.length > 0) {
        for (const f of e.fieldErrors) {
          if ((FIELDS as readonly string[]).includes(f.field)) {
            setError(f.field as (typeof FIELDS)[number], { message: f.message })
          }
        }
      } else setFormError(errorMessage(e))
    }
  })

  return (
    <SectionCard title="Asosiy ma'lumot" editing={editing} onEdit={open}>
      {!editing ? (
        <div>
          <KV label="Ism">{user.firstName}</KV>
          <KV label="Familiya">{user.lastName}</KV>
          <KV label="Username">{user.username ? `@${user.username}` : null}</KV>
          <KV label="Email">{user.email}</KV>
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="stack-sm">
          <Input label="Ism" error={errors.firstName?.message} {...register('firstName')} />
          <Input label="Familiya" error={errors.lastName?.message} {...register('lastName')} />
          {fromTelegram ? (
            <div className="stack-xs">
              <Input label="Username" value={user.username ?? ''} disabled />
              <p className="t-caption muted">
                Username Telegram'dan olinadi, bu yerda o'zgartirib bo'lmaydi.
              </p>
            </div>
          ) : (
            <Input label="Username" error={errors.username?.message} {...register('username')} />
          )}
          <Input label="Email" type="email" error={errors.email?.message} {...register('email')} />
          <div className="cluster">
            <Button type="submit" size="sm" loading={update.isPending}>
              Saqlash
            </Button>
            <Button type="button" variant="text" size="sm" onClick={() => setEditing(false)}>
              Bekor qilish
            </Button>
          </div>
        </form>
      )}
      {error && (
        <p role="alert" className="t-caption error-text">
          {error}
        </p>
      )}
    </SectionCard>
  )
}
