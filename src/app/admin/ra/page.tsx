import { getArBuild } from '@/lib/ar-build'
import { listPictograms } from '@/lib/pictograms'
import { ArBuildPanel } from '../components/ArBuildPanel'

export default async function RealidadAumentadaPage() {
  const [items, build] = await Promise.all([listPictograms(), getArBuild()])
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Realidad aumentada</h1>
        <p className="mt-1 text-sm text-slate-500">
          Compila el archivo de reconocimiento a partir de los pictogramas activos.
        </p>
      </div>
      <ArBuildPanel
        items={items}
        targetsUrl={build?.targetsUrl ?? null}
        compiledAt={build?.compiledAt ?? null}
      />
    </div>
  )
}
