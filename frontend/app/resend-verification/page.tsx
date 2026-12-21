"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { buildBackendUrl } from "@/lib/backend"

export default function ResendVerificationPage() {
  const [email, setEmail] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (isLoading || !email.trim()) return

    setIsLoading(true)
    setMessage("")
    setError("")

    try {
      const response = await fetch(buildBackendUrl("/api/resend-verification"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      })
      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        setError(typeof data?.error === "string" ? data.error : "No se pudo procesar el pedido")
        return
      }

      setMessage(data.message || "Revisá tu email para continuar.")
    } catch {
      setError("Error de conexión. Probá de nuevo.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen animated-gradient flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
        <h1 className="text-center text-3xl font-semibold text-gray-900">Reenviar confirmación</h1>
        <p className="mb-6 mt-3 text-center text-sm text-gray-600">
          Ingresá tu email y te enviaremos un nuevo enlace si tu cuenta está pendiente.
        </p>

        {message ? (
          <div className="text-center">
            <p className="text-gray-700">{message}</p>
            <Link href="/auth" className="mt-6 inline-block w-full">
              <Button variant="primary" className="w-full">
                Volver al inicio de sesión
              </Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="tu@email.com"
                autoComplete="email"
                required
                autoFocus
              />
            </div>

            {error && (
              <div className="text-center text-sm text-red-600" role="alert">
                {error}
              </div>
            )}

            <Button type="submit" variant="primary" className="w-full" disabled={isLoading}>
              {isLoading ? "Enviando..." : "Reenviar confirmación"}
            </Button>
          </form>
        )}

        {!message && (
          <div className="mt-6 text-center">
            <Link href="/auth" className="text-sm text-gray-600 underline hover:text-gray-900">
              Volver al inicio de sesión
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
