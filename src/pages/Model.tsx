import { StandardPageLayout } from '../sw-ui/StandardPageLayout'
import SectionCard from '../components/ui/SectionCard'
import { useOutletContext } from 'react-router-dom'
import { ViewMode } from '../sw-ui/MainLayout'
import { Box } from 'lucide-react'
import { cn } from '../lib/utils'
import { useState } from 'react'

type ContextType = {
  theme: 'blue' | 'olive'
  viewMode: ViewMode
}

export default function Model() {
  const { theme, viewMode } = useOutletContext<ContextType>()
  const [selectedChips, setSelectedChips] = useState<string[]>([])
  const [animatingChips, setAnimatingChips] = useState<string[]>([])

  const toggleChip = (label: string) => {
    if (selectedChips.includes(label)) {
      setSelectedChips(prev => prev.filter(c => c !== label))
    } else {
      setSelectedChips(prev => [...prev, label])
    }
  }

  const triggerAnimation = (label: string) => {
    setAnimatingChips(prev => [...prev, label])
    setTimeout(() => {
      setAnimatingChips(prev => prev.filter(c => c !== label))
    }, 500)
  }

  return (
    <StandardPageLayout
      title="3D MODEL"
      subtitle="Visualizzatore modelli BIM"
      theme={theme}
      titleClassName={viewMode === 'tablet' ? 'TitoliTablet' : viewMode === 'mobile' ? 'TitoliMobile' : undefined}
      className="flex-1 flex flex-col min-h-0"
      header={<Box className="w-12 h-12 text-white" />}
    >
      <div className={cn(
        "w-full flex-1 min-h-0", 
        viewMode === 'desktop' ? "grid grid-cols-4 gap-6 md:p-6 h-full" : "flex flex-col gap-3 p-3 overflow-y-auto"
      )}>
          <div className={cn(
            viewMode === 'desktop' ? "col-span-3 flex flex-col gap-4 h-full" : "w-full flex flex-col gap-3"
          )}>
             <div className={cn(
                "bg-black rounded-lg shadow-xl relative overflow-hidden flex items-center justify-center border border-white/10 shrink-0",
                viewMode === 'desktop' ? "h-[70%] min-h-[600px]" : "h-[400px]"
             )}>
                 <span className="text-gray-400">3D Model Component Placeholder</span>
             </div>
             
             {(viewMode === 'desktop' || viewMode === 'tablet') && (
                <div className="flex gap-4 w-full">
                   {/* Group 1: Status Chips */}
                   <div className="flex gap-2 flex-[3]">
                      {['ESISTENTE', 'DEMOLIZIONI', 'COSTRUZIONI'].map((label, index) => {
                        const isSelected = selectedChips.includes(label);
                        return (
                        <button 
                            key={label}
                            onClick={() => toggleChip(label)}
                            className={cn(
                                "flex-1 h-[26px] rounded-full border border-white/50 text-white font-bold tracking-wider transition-all duration-300 truncate relative overflow-hidden",
                                index === 0 ? "bg-gray-500 hover:bg-gray-400" : 
                                index === 1 ? "bg-yellow-600 hover:bg-yellow-500" : 
                                "bg-red-600 hover:bg-red-500",
                                viewMode === 'tablet' ? "text-[8px] px-1" : "text-[10px] px-3",
                                isSelected && "ring-2 ring-white shadow-[0_0_10px_rgba(255,255,255,0.7)]"
                            )}
                        >
                            {label}
                        </button>
                      )})}
                   </div>
                   
                   {/* Group 2: Camera Controls */}
                   <div className="flex gap-2 flex-[5]">
                      {['PROSPETTIVA', 'ORTHO', 'XY GRID', 'CENTRA', 'RESET CAM'].map((label) => {
                        const isToggle = ['PROSPETTIVA', 'ORTHO', 'XY GRID'].includes(label);
                        const isSelected = isToggle && selectedChips.includes(label);
                        const isAnimating = animatingChips.includes(label);
                        
                        return (
                        <button 
                          key={label}
                          onClick={() => {
                              if (isToggle) {
                                  toggleChip(label);
                              } else {
                                  triggerAnimation(label);
                              }
                          }}
                          className={cn(
                            "flex-1 h-[26px] rounded-full border border-white/50 bg-black text-white font-bold tracking-wider hover:bg-white/10 transition-all duration-300 truncate relative overflow-hidden",
                            viewMode === 'tablet' ? "text-[8px] px-1" : "text-[10px] px-3",
                            isSelected && "ring-2 ring-white shadow-[0_0_10px_rgba(255,255,255,0.7)]",
                            isAnimating && "animate-pulse ring-2 ring-white shadow-[0_0_15px_rgba(255,255,255,0.9)]"
                          )}
                        >
                          {label}
                        </button>
                      )})}
                   </div>
                </div>
             )}
             
             {/* LUCIDI for Desktop below Model Placeholder */}
             {viewMode === 'desktop' && (
                 <SectionCard 
                    title="LUCIDI" 
                    className="bg-transparent shadow-xl flex-1 border border-white/10"
                    contentClassName="p-4"
                    titleClassName="gantt-body text-[10px] sm:text-xs md:text-sm text-gray-500 uppercase tracking-widest break-words px-0 m-0"
                 >
                    <p className="text-gray-400 text-sm m-0 px-0">stato di visualizzazione dei lucidi presenti</p>
                 </SectionCard>
             )}
          </div>

          <div className={cn(
            viewMode === 'desktop' ? "col-span-1 flex flex-col h-full" : "w-full flex flex-col gap-3"
          )}>
               <SectionCard 
                  title="Model Info" 
                  className={cn("bg-transparent shadow-xl border border-white/10", viewMode === 'desktop' ? "flex-1" : "w-full")}
                  contentClassName={viewMode === 'desktop' ? "p-4" : "px-[2px] py-4"}
                  titleClassName="gantt-body text-[10px] sm:text-xs md:text-sm text-gray-500 uppercase tracking-widest break-words px-0 m-0"
               >
                  <p className="text-gray-400 text-sm m-0 px-0">Dettagli del modello selezionato...</p>
               </SectionCard>

               {/* LUCIDI for Tablet/Mobile (below Model Info) */}
               {viewMode !== 'desktop' && (
                 <SectionCard 
                    title="LUCIDI" 
                    className="bg-transparent shadow-xl w-full border border-white/10"
                    contentClassName="px-[2px] py-4"
                    titleClassName="gantt-body text-[10px] sm:text-xs md:text-sm text-gray-500 uppercase tracking-widest break-words px-0 m-0"
                 >
                    <p className="text-gray-400 text-sm m-0 px-0">stato di visualizzazione dei lucidi presenti</p>
                 </SectionCard>
               )}
          </div>
      </div>
    </StandardPageLayout>
  )
}
