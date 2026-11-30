import { Link } from '@inertiajs/react'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { AuthShell } from '@/components/auth/auth_shell'
import { Alert, AlertDescription } from '@/components/ui'
import { Button } from '@/components/ui/button'
import { type ServerErrorResponse, serverErrorResponder } from '@/lib/error'
import api from '@/lib/http'

interface CheckEmailProps {
  qs: { email?: string }
  errors?: { message?: string }
}

export default function CheckEmail({ qs, errors }: CheckEmailProps) {
  const email = qs?.email?.trim() || ''

  const { mutate: resendVerification, isPending } = useMutation({
    mutationFn: () => api.post('/auth/verify-email/resend', { email }),
    onSuccess: () => {
      toast.success('Verification email sent!', {
        description: 'Please check your inbox for the link.',
      })
    },
    onError: (err: ServerErrorResponse) => {
      const error = serverErrorResponder(err)
      toast.error(error || 'Failed to send verification email. Please try again.')
    },
  })

  return (
    <AuthShell
      title='Check Your Email'
      heading='Verify your email'
      panelLine='One more step before you start logging.'
      description={
        email ? (
          <>
            We sent a verification link to <span className='font-medium text-foreground'>{email}</span>
          </>
        ) : (
          'We sent a verification link to your email address.'
        )
      }
      footer={
        <p className='text-center text-sm text-muted-foreground'>
          Already verified?{' '}
          <Link
            href='/login'
            className='text-primary underline underline-offset-4 hover:text-primary/90'>
            Sign in
          </Link>
        </p>
      }>
      <div className='space-y-4 text-center'>
        {errors?.message ? (
          <Alert variant='destructive'>
            <AlertDescription>{errors.message}</AlertDescription>
          </Alert>
        ) : null}

        <p className='text-sm text-muted-foreground'>
          Open the email and click the verification link to activate your account. You won&apos;t be
          able to sign in until your email is verified.
        </p>

        {email ? (
          <Button
            type='button'
            variant='outline'
            className='w-full'
            onClick={() => resendVerification()}
            isLoading={isPending}
            loadingText='Sending…'>
            Resend verification email
          </Button>
        ) : null}

        <p className='text-xs text-muted-foreground'>
          Didn&apos;t get it? Check spam, or resend the email above.
        </p>
      </div>
    </AuthShell>
  )
}
