"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Eye, EyeOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { buildBackendUrl } from "@/lib/backend"

export default function RegisterPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [passwordConfirmation, setPasswordConfirmation] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [wantsCaliopeNews, setWantsCaliopeNews] = useState(false)
  const [wantsLaiaNews, setWantsLaiaNews] = useState(false)
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (isLoading) return

    setError("")

    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres")
      return
    }
    if (password !== passwordConfirmation) {
      setError("Las contraseñas no coinciden")
      return
    }
    if (!termsAccepted) {
      setError("Tenés que aceptar los términos de uso y condiciones")
      return
    }

    setIsLoading(true)

    try {
      const response = await fetch(buildBackendUrl("/api/register"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          email: email.trim(),
          password,
          password_confirmation: passwordConfirmation,
          wants_caliope_news: wantsCaliopeNews,
          wants_laia_news: wantsLaiaNews,
          terms_accepted: termsAccepted,
        }),
      })
      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        setError(typeof data?.error === "string" ? data.error : "No se pudo crear la cuenta")
        return
      }

      router.push("/welcome")
    } catch {
      setError("Error de conexión. Probá de nuevo.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen animated-gradient flex items-center justify-center p-4 py-10">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-semibold text-gray-900">Creá tu cuenta</h1>
          <p className="mt-2 text-sm text-gray-600">Registrate para empezar a usar Calíope.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="tu@email.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              maxLength={100}
              required
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Contraseña</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Mínimo 6 caracteres"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="new-password"
                className="pr-12"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                aria-label={showPassword ? "Ocultar contraseñas" : "Mostrar contraseñas"}
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password-confirmation">Confirmar contraseña</Label>
            <Input
              id="password-confirmation"
              type={showPassword ? "text" : "password"}
              placeholder="Repetí tu contraseña"
              value={passwordConfirmation}
              onChange={(event) => setPasswordConfirmation(event.target.value)}
              autoComplete="new-password"
              required
            />
          </div>

          <div className="space-y-3 rounded-lg bg-gray-50 p-4">
            <label className="flex cursor-pointer items-start gap-3 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={wantsCaliopeNews}
                onChange={(event) => setWantsCaliopeNews(event.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#1862A2]"
              />
              <span>Quiero recibir novedades de Calíope</span>
            </label>
            <label className="flex cursor-pointer items-start gap-3 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={wantsLaiaNews}
                onChange={(event) => setWantsLaiaNews(event.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#1862A2]"
              />
              <span>Quiero recibir novedades de LAIA</span>
            </label>
          </div>

          <label className="flex cursor-pointer items-start gap-3 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={termsAccepted}
              onChange={(event) => setTermsAccepted(event.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#1862A2]"
              required
            />
            <span>
              Acepto los{" "}
              <Link
                href="/terminos"
                target="_blank"
                className="text-[#1862A2] underline hover:text-[#124d82]"
              >
                términos de uso y condiciones
              </Link>
            </span>
          </label>

          {error && (
            <div className="text-center text-sm text-red-600" role="alert">
              {error}
            </div>
          )}

          <Button
            type="submit"
            disabled={isLoading}
            variant="primary"
            className="w-full rounded-lg py-3 font-medium"
          >
            {isLoading ? "Creando cuenta..." : "Crear cuenta"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          ¿Ya tenés cuenta?{" "}
          <Link href="/auth" className="text-[#1862A2] underline hover:text-[#124d82]">
            Iniciá sesión
          </Link>
        </p>
      </div>
    </div>
  )
}
