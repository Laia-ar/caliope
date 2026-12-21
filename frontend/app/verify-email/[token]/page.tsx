"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { buildBackendUrl } from "@/lib/backend"

export default function VerifyEmailPage() {
  const params = useParams()
  const token = params.token as string
  const requestStarted = useRef(false)
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading")
  const [message, setMessage] = useState("Estamos confirmando tu email...")

  useEffect(() => {
    if (requestStarted.current) return
    requestStarted.current = true

    const verify = async () => {
      try {
        const response = await fetch(
          buildBackendUrl(`/api/verify-email/${encodeURIComponent(token)}`),
          { method: "POST" },
        )
        const data = await response.json().catch(() => ({}))

        if (!response.ok) {
          setStatus("error")
          setMessage(typeof data?.error === "string" ? data.error : "No se pudo confirmar el email")
          return
        }

        setStatus("success")
        setMessage(data.message || "Email confirmado. Ya podés iniciar sesión.")
      } catch {
        setStatus("error")
        setMessage("Error de conexión. Probá de nuevo.")
      }
    }

    void verify()
  }, [token])

  return (
    <div className="min-h-screen animated-gradient flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-xl">
        <h1 className="text-3xl font-semibold text-gray-900">
          {status === "success" ? "Email confirmado" : status === "error" ? "No pudimos confirmar" : "Confirmando email"}
        </h1>
        <p className="mt-4 text-gray-700" role="status">
          {message}
        </p>

        {status === "success" && (
          <Link href="/auth" className="mt-6 inline-block w-full">
            <Button variant="primary" className="w-full">
              Iniciar sesión
            </Button>
          </Link>
        )}

        {status === "error" && (
          <Link href="/resend-verification" className="mt-6 inline-block w-full">
            <Button variant="outline" className="w-full">
              Solicitar un nuevo enlace
            </Button>
          </Link>
        )}
      </div>
    </div>
  )
}
