import { StandardPageLayout } from '../sw-ui/StandardPageLayout'
import SectionCard from '../components/ui/SectionCard'
import { useOutletContext } from 'react-router-dom'
import { ViewMode } from '../sw-ui/MainLayout'

type ContextType = {
  theme: 'blue' | 'olive'
  viewMode: ViewMode
}

export default function Cme() {
  const { theme, viewMode } = useOutletContext<ContextType>()

  return (
    <StandardPageLayout
      title="CME"
      subtitle="Computo Metrico Estimativo"
      theme={theme}
      titleClassName={viewMode === 'tablet' ? 'TitoliTablet' : viewMode === 'mobile' ? 'TitoliMobile' : undefined}
      className="flex-1 flex flex-col min-h-0"
    >
      <div className="md:p-6 w-full flex-1 flex flex-col min-h-0">
        <SectionCard title="CME Editor" className="flex-1 flex flex-col min-h-0" contentClassName="flex-1 flex flex-col min-h-0 p-0">
          <div className="flex-1 flex items-center justify-center border border-white/10 rounded-lg bg-white/5 min-h-0">
            <span className="text-gray-400">CME Component Placeholder</span>
          </div>
        </SectionCard>
      </div>
    </StandardPageLayout>
  )
}
