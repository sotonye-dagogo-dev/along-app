"use client"

import React, { useState } from "react"
import Link from "next/link"
import { Mail, Lock, User, Eye, EyeOff, AlertCircle } from "lucide-react"
import { AppButton, AppInput, AppCard, AppDivider, AppAlert } from "@/app/components/ui"
import { toastService } from "@/app/lib/services/toastService"
import { trackAnalyticsEvent } from "@/app/lib/analytics"

/** Invite code from the URL (?ref=…), if the user arrived via an invite link. */
function useInviteRef(): string | null {
  const [refCode, setRefCode] = useState<string | null>(null)
  React.useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search)
      // Canonical ?ref= wins; accept legacy ?referral=/ ?invite= aliases so
      // hand-typed or older shared links still link the inviter.
      const raw = params.get("ref") ?? params.get("referral") ?? params.get("invite")
      const cleaned = raw ? raw.trim().replace(/[\s<>"]/g, "") : ""
      setRefCode(cleaned.length > 0 ? cleaned : null)
    } catch {
      setRefCode(null)
    }
  }, [])
  return refCode
}

export default function RegisterPage() {
  const [form, setForm] = useState({ firstName: "", lastName: "", userName: "", email: "", password: "" })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const refCode = useInviteRef()

  const updateField = (name: string, value: string) => {
    setForm((prev) => ({ ...prev, [name]: value }))
    setFieldErrors((prev) => ({ ...prev, [name]: "" }))
  }

  const validate = () => {
    const errors: Record<string, string> = {}
    if (!form.firstName.trim()) errors.firstName = "First name is required"
    if (!form.lastName.trim()) errors.lastName = "Last name is required"
    if (!form.userName.trim()) errors.userName = "Username is required"
    if (!form.email.trim()) errors.email = "Email is required"
    if (!form.password) errors.password = "Password is required"
    else if (form.password.length < 8) errors.password = "Password must be at least 8 characters"
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (!validate()) return

    setLoading(true)
    try {
      // Referral codes arrive as ?ref= on the invite link (/register?ref=…).
      // Forward them to the API so email+password signups link the inviter —
      // Google signups carry the same code via OAuth `state` (see below).
      const registerUrl = refCode
        ? `/api/auth/register?ref=${encodeURIComponent(refCode)}`
        : "/api/auth/register"
      const res = await fetch(registerUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Mirror the referral code in the body as well as the query string so
        // the link survives clients/proxies that strip URL params.
        body: JSON.stringify(refCode ? { ...form, ref: refCode } : form),
      })
      // Parse once (body can only be read once) — success carries the
      // server cooldown so the OTP timer and throttle agree from the start,
      // plus an honest `sent` flag (the code IS saved even when delivery
      // failed, so we still advance to the OTP screen with a warning).
      let successData: { cooldown?: number; sent?: boolean; message?: string; reason?: string } | null = null
      try {
        const text = await res.text()
        successData = text ? JSON.parse(text) as { error?: string; fieldErrors?: Record<string, string>; cooldown?: number } : null
      } catch {
        // Non-JSON body (gateway timeout page etc.) — handled by status below.
        successData = null
      }
      if (!res.ok) {
        const data = successData as { error?: string; fieldErrors?: Record<string, string> } | null
        if (data?.fieldErrors && typeof data.fieldErrors === "object") {
          setFieldErrors((prev) => ({ ...prev, ...data.fieldErrors! }))
        }
        throw new Error(
          data?.error ??
          (res.status === 504 || res.status === 503 ? "Server is busy. Please try again in a moment." :
            res.status === 429 ? "Too many attempts. Please wait and try again." :
              `Request failed (${res.status}). Please try again.`)
        )
      }
      if (successData && successData.sent === false) {
        toastService.info(
          successData.message ?? "Account created, but the email could not be delivered. Use Resend after the timer — your newest code stays valid."
        )
      } else {
        toastService.success("Account created! Check your email for the verification code.")
      }
      trackAnalyticsEvent("sign_up", { method: "email" })
      const cooldownSuffix =
        successData && typeof successData.cooldown === "number"
          ? `&cooldown=${successData.cooldown}`
          : ""
      setTimeout(() => { window.location.href = `/otp?email=${encodeURIComponent(form.email.trim().toLowerCase())}${cooldownSuffix}` }, 300)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Something went wrong"
      if (msg.includes("Unexpected token") || msg.includes("is not valid JSON")) {
        setError("Server is busy. Please try again in a moment.")
      } else {
        setError(msg)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <AppCard variant="elevated" className="p-10">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-text-primary mb-2">Create account</h1>
        <p className="text-sm text-text-secondary">Join the Along community</p>
      </div>

      {error && (
        <AppAlert variant="error" className="mb-6" dismissible onDismiss={() => setError("")}>
          {error}
        </AppAlert>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <AppInput
            label="First name"
            placeholder="John"
            icon={<User size={16} />}
            value={form.firstName}
            onChange={(e) => updateField("firstName", e.target.value)}
            error={fieldErrors.firstName}
          />
          <AppInput
            label="Last name"
            placeholder="Doe"
            icon={<User size={16} />}
            value={form.lastName}
            onChange={(e) => updateField("lastName", e.target.value)}
            error={fieldErrors.lastName}
          />
        </div>
        <AppInput
          label="Username"
          placeholder="Choose a username"
          icon={<User size={16} />}
          value={form.userName}
          onChange={(e) => updateField("userName", e.target.value)}
          error={fieldErrors.userName}
        />
        <AppInput
          label="Email"
          type="email"
          placeholder="you@example.com"
          icon={<Mail size={16} />}
          data-tour="register-email"
          value={form.email}
          onChange={(e) => updateField("email", e.target.value)}
          error={fieldErrors.email}
        />
        <div className="flex flex-col gap-1.5">
          <label htmlFor="password" className="text-sm font-medium text-text-primary">Password</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none shrink-0"><Lock size={16} /></span>
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Create a password"
              value={form.password}
              onChange={(e) => updateField("password", e.target.value)}
              className={`h-[40px] w-full border-[1.5px] rounded-sm bg-bg-base px-[12px] text-sm text-text-primary pl-10 pr-10 placeholder:text-text-muted transition-all duration-fast focus:outline-none focus:border-primary focus:shadow-[0_0_0_3px_rgba(0,98,59,0.12)] ${fieldErrors.password ? 'border-error-border focus:border-error-border focus:shadow-[0_0_0_3px_rgba(127,29,29,0.12)]' : 'border-border'}`}
              aria-invalid={fieldErrors.password ? "true" : undefined}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary border-none bg-transparent cursor-pointer p-0"
              aria-label={showPassword ? "Hide password" : "Show password"}
              tabIndex={-1}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {fieldErrors.password && (
            <span className="flex items-center gap-1 text-xs text-error-text" role="alert">
              <AlertCircle size={12} />
              {fieldErrors.password}
            </span>
          )}
        </div>

        <AppButton type="submit" variant="primary" size="lg" fullWidth loading={loading}>
          Create Account
        </AppButton>
      </form>

      <AppDivider className="my-6">or continue with</AppDivider>

      <AppButton
        type="button"
        variant="secondary"
        fullWidth
        className="bg-bg-card border-border text-text-primary hover:bg-bg-elevated"
        onClick={() => {
          window.location.href = refCode
            ? `/api/auth/google?state=${encodeURIComponent(`ref:${refCode}`)}`
            : '/api/auth/google'
        }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
        </svg>
        Sign up with Google
      </AppButton>

      <Link href="/home" className="block text-center text-sm text-text-secondary hover:text-text-primary mt-4 underline underline-offset-2">
        Continue as guest
      </Link>

      <p className="text-center text-sm text-text-secondary mt-6">
        Already have an account?{" "}
        <Link href={refCode ? `/login?ref=${encodeURIComponent(refCode)}` : "/login"} className="text-primary font-medium hover:text-primary-dark transition-colors duration-fast">
          Sign in
        </Link>
      </p>
    </AppCard>
  )
}
