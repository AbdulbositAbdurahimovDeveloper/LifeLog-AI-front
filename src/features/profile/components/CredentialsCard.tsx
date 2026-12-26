// Created by: Abdulbosit
import { useState } from 'react'
import type { Me } from '@/features/auth'
import { ResetPassword } from '@/features/auth/components/ResetPassword'
import { VerifyCode } from '@/features/auth/components/VerifyCode'
import { codeSent, usePendingVerification } from '@/features/auth/pendingVerification'
import { Button, Card } from '@/shared/ui'
import { useSetCredentials, useVerifyCredentials } from '../hooks'
import { CredentialsForm } from './CredentialsForm'
import { PasswordForm } from './PasswordForm'

/** Email va parol: qo'yish, emailni kod bilan tasdiqlash yoki mavjud parolni almashtirish. */
export function CredentialsCard({ me }: { me: Me }) {
  const set = useSetCredentials()
  const verify = useVerifyCredentials()
  const [pending, setPending] = usePendingVerification('credentials')
  // Faqat kodni qayta so'rash uchun, oyna ochiq turguncha xotirada
  const [password, setPassword] = useState('')
  const [notice, setNotice] = useState<string | null>(null)
  const [forgot, setForgot] = useState(() => sessionStorage.getItem('ll.reset') !== null)
  // /me parol borligini aytmaydi: Google ulangan bo'lsa email o'sha yerdan kelgan, parol yo'q bo'lishi mumkin
  const [hasPassword, setHasPassword] = useState(me.email !== null && !me.googleLinked)

  const finish = (text: string) => {
    setPending(null)
    setPassword('')
    setHasPassword(true)
    setNotice(text)
  }

  const submit = async (email: string, newPassword: string) => {
    setNotice(null)
    const r = await set.mutateAsync({ email, password: newPassword })
    if (!r.verificationRequired) return finish("Parol o'rnatildi ✓")
    setPassword(newPassword)
    setPending(codeSent(email, r.expiresIn))
  }

  if (pending) {
    return (
      <Card className="stack-sm">
        <h2 className="t-tagline">Emailni tasdiqlang</h2>
        <VerifyCode
          pending={pending}
          onChange={setPending}
          onVerify={async (code) => {
            await verify.mutateAsync(code)
            finish("Email tasdiqlandi, parol o'rnatildi ✓")
          }}
          onResend={password ? () => submit(pending.email, password) : undefined}
          onBack={() => {
            setPending(null)
            setPassword('')
          }}
        />
      </Card>
    )
  }

  if (forgot && me.email) {
    return (
      <Card className="stack-sm">
        <h2 className="t-tagline">Parolni tiklash</h2>
        <ResetPassword email={me.email} onBack={() => setForgot(false)} />
      </Card>
    )
  }

  return (
    <Card className="stack-sm">
      <h2 className="t-tagline">{hasPassword ? 'Parolni almashtirish' : 'Email va parol'}</h2>
      {notice && (
        <p role="status" className="t-caption">
          {notice}
        </p>
      )}
      {hasPassword ? (
        <>
          {me.email && <p className="muted">Email: {me.email}</p>}
          <PasswordForm />
        </>
      ) : (
        <CredentialsForm
          // Google ulansa email /me dan keladi: forma shu qiymat bilan qayta ochilsin
          key={me.email}
          email={me.email}
          onSubmit={submit}
          onAlreadySet={(message) => {
            setHasPassword(true)
            setNotice(message)
          }}
        />
      )}
      {!notice && me.email && (me.googleLinked || me.telegramLinked) && (
        <Button
          variant="text"
          size="sm"
          onClick={() => {
            setHasPassword(!hasPassword)
            setNotice(null)
          }}
        >
          {hasPassword ? "Parolim yo'q, o'rnatish" : 'Parolim bor, almashtirish'}
        </Button>
      )}
      {me.email && (
        <Button variant="text" size="sm" onClick={() => setForgot(true)}>
          Parolni unutdingizmi?
        </Button>
      )}
    </Card>
  )
}
