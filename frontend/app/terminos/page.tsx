import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-gray-50 px-4 py-12">
      <div className="mx-auto max-w-2xl rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-semibold text-gray-900">Términos de uso y condiciones</h1>
        <p className="mt-3 text-sm text-gray-500">
          Texto provisorio. Estos términos serán revisados y reemplazados por la versión definitiva.
        </p>

        <div className="mt-8 space-y-6 text-gray-700">
          <section>
            <h2 className="text-lg font-medium text-gray-900">Uso del servicio</h2>
            <p className="mt-2">
              Calíope es una herramienta de escritura. La persona usuaria es responsable del uso que
              haga del servicio y de los contenidos que genere, cargue o comparta.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-medium text-gray-900">Cuenta de usuario</h2>
            <p className="mt-2">
              La persona usuaria debe proporcionar un email válido, mantener su contraseña segura y
              avisar al equipo si detecta un acceso no autorizado a su cuenta.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-medium text-gray-900">Comunicaciones</h2>
            <p className="mt-2">
              El envío de novedades de Calíope y de LAIA es opcional y responde a las preferencias
              seleccionadas durante el registro.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-medium text-gray-900">Contacto</h2>
            <p className="mt-2">
              Para consultas sobre estos términos o sobre la cuenta, escribinos a hola@laia.ar.
            </p>
          </section>
        </div>

        <Link href="/register" className="mt-8 inline-block">
          <Button variant="outline">Volver al registro</Button>
        </Link>
      </div>
    </main>
  )
}
