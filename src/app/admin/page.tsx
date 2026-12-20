import { UserButton } from '@clerk/nextjs'

export default function AdminPage() {
  return (
    <main className="mx-auto max-w-4xl p-6">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Administración de pictogramas</h1>
        <UserButton />
      </header>
      <p className="text-gray-600">
        Sesión iniciada. El CRUD de pictogramas se añadirá en el siguiente paso.
      </p>
    </main>
  )
}
