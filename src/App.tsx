import { useState, useEffect } from 'react'
import { StandardPageLayout } from './sw-ui/StandardPageLayout'
import { HeaderDesktop } from './sw-ui/HeaderDesktop'
import { FooterDesktop } from './sw-ui/FooterDesktop'
import { CollapsibleSidebar, type CollapsibleSidebarItem } from './sw-ui/CollapsibleSidebar'
import { Button } from './components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './components/ui/card'
import { Input } from './components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs'
import SectionCard from './components/ui/SectionCard'
import { BadgeMenu, BadgeMenuLink, type BadgeMenuItem } from './components/ui/BadgeMenu'
import { GruppoUtility } from './components/ui/GruppoUtility'
import './sw-ui/styles.css'
import { LayoutDashboard, Settings, FileText, User, ChevronRight, Palette, Monitor, Tablet, Smartphone } from 'lucide-react'
import { cn } from './lib/utils'

function App() {
  const [collapsed, setCollapsed] = useState(false)
  const [theme, setTheme] = useState<'blue' | 'olive'>('olive')
  const [viewMode, setViewMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop')
  const [containerWidth, setContainerWidth] = useState<string>('100%')

  useEffect(() => {
    switch (viewMode) {
      case 'desktop':
        setContainerWidth('100%')
        break
      case 'tablet':
        setContainerWidth('820px') // Max width for tablet as requested
        break
      case 'mobile':
        setContainerWidth('402px') // Max width for mobile as requested
        break
    }
  }, [viewMode])

  const sidebarItems: CollapsibleSidebarItem[] = [
    { key: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" />, to: '#' },
    { key: 'projects', label: 'Progetti', icon: <FileText className="w-4 h-4" />, to: '#' },
    { key: 'users', label: 'Utenti', icon: <User className="w-4 h-4" />, to: '#' },
    { key: 'settings', label: 'Impostazioni', icon: <Settings className="w-4 h-4" />, to: '#' },
  ]

  const menuItems: BadgeMenuItem[] = [
    { key: 'dashboard', label: 'Dashboard Utente', onClick: () => console.log('Dashboard') },
    { key: 'cantieri', label: 'Cantieri', onClick: () => console.log('Cantieri') },
    { 
      key: 'menu', 
      label: 'Menu', 
      content: (
        <>
          <BadgeMenuLink onClick={() => console.log('Sub 1')}>
            <span className="flex-1">Lista Progetti</span>
            <ChevronRight className="w-3 h-3 opacity-50" />
          </BadgeMenuLink>
          <BadgeMenuLink onClick={() => console.log('Sub 2')}>
            <span className="flex-1">Archivio</span>
          </BadgeMenuLink>
          <div className="h-px bg-white/10 my-1" />
          <BadgeMenuLink onClick={() => console.log('Sub 3')}>
            <span className="flex-1 text-red-400">Esci</span>
          </BadgeMenuLink>
        </>
      )
    },
    { key: 'cantieri2', label: 'Cantieri', onClick: () => console.log('Cantieri') },
    { key: 'cantieri3', label: 'Cantieri', onClick: () => console.log('Cantieri') },
    { key: 'cantieri4', label: 'Cantieri', onClick: () => console.log('Cantieri') },
    { key: 'cantieri5', label: 'Cantieri', onClick: () => console.log('Cantieri') },
  ];

  return (
    <div className="flex flex-col h-screen w-full bg-[#111] items-center overflow-hidden">
      {/* View Mode Selector */}
      <div className="flex items-center gap-4 p-2 bg-[#050505] w-full border-b border-white/10 justify-center shrink-0 z-50">
        <span className="text-xs text-gray-500 font-mono uppercase">Viewport Mode</span>
        <div className="flex bg-gray-900 rounded-lg p-1 border border-white/10">
          <button
            onClick={() => setViewMode('desktop')}
            className={cn(
              "flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all",
              viewMode === 'desktop' ? "bg-white text-black shadow-sm" : "text-gray-400 hover:text-white hover:bg-white/5"
            )}
          >
            <Monitor className="w-3 h-3" />
            Desktop
          </button>
          <button
            onClick={() => setViewMode('tablet')}
            className={cn(
              "flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all",
              viewMode === 'tablet' ? "bg-white text-black shadow-sm" : "text-gray-400 hover:text-white hover:bg-white/5"
            )}
          >
            <Tablet className="w-3 h-3" />
            Tablet
          </button>
          <button
            onClick={() => setViewMode('mobile')}
            className={cn(
              "flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all",
              viewMode === 'mobile' ? "bg-white text-black shadow-sm" : "text-gray-400 hover:text-white hover:bg-white/5"
            )}
          >
            <Smartphone className="w-3 h-3" />
            Mobile
          </button>
        </div>
        <span className="text-xs text-gray-500 font-mono ml-2">
          {viewMode === 'desktop' ? '> 820px' : viewMode === 'tablet' ? '402px - 820px' : '< 402px'}
        </span>
      </div>

      {/* Main App Container */}
      <div 
        className={cn(
          "flex flex-col h-full bg-[#050505] transition-all duration-300 ease-in-out shadow-2xl relative border-x border-white/5",
          viewMode !== 'desktop' && "my-4 rounded-xl border border-white/10 overflow-hidden"
        )}
        style={{ width: containerWidth, maxWidth: '100%' }}
      >
      <HeaderDesktop 
        className="bg-black border-b border-white/10 shrink-0"
        left={
          <div className="pl-3">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 47.4 42.72" className="h-10 w-auto">
              <defs>
                <style>{`.cls-1{fill:#fff;}.cls-2{fill:none;stroke:#fff;stroke-miterlimit:10;}`}</style>
              </defs>
              <g id="Livello_6" data-name="Livello 6">
                <g>
                  <path className="cls-1" d="M20.09,41.79a.84.84,0,0,1-.87.51c-1.79,0-3.58,0-5.36,0a4.2,4.2,0,0,1-3.76-2.16c-1.09-1.85-3.41-5.41-5-8a1.27,1.27,0,0,1,1.09-1.94c2.45,0,5,.06,7.34,0a1,1,0,0,1,.91.49,19.55,19.55,0,0,1,1.09,1.63c1.29-2.29,2.66-4.54,4-6.83H17.35c-4.85,0-8.11,0-13,0A4.14,4.14,0,0,1,.81,23.61a4.16,4.16,0,0,1-.15-4.72C3.77,13.4,6.91,7.92,10,2.43A4.46,4.46,0,0,1,14.16,0H32.84A4.17,4.17,0,0,1,37,4.19a4.23,4.23,0,0,1-4.21,4.34c-4.74,0-9.49,0-14.23,0a3.34,3.34,0,0,0-3.08,1.82c-1.12,2-2.23,4-3.35,5.93l-.32.6h4.94c3.4,0,6.79,0,10.19,0,3.06,0,5.36,3.5,3.83,6.16Z"/>
                  <path className="cls-2" d="M35.81,41.73C38.92,36.28,43.15,29,46.24,23.5a4.77,4.77,0,0,0,0-4.67c-.61-1.08-1.24-2.16-1.87-3.24C43.42,13.93,41.19,10,40.1,8c-.21-.38-.51-.25-.65,0L39,8.7c-.58,1-.68,1.18-1.26,2.21-.93,1.64-1.85,3.22-2.78,4.88a.92.92,0,0,0,0,.61c.65,1.28,3,2.94,1.39,6.61L31.2,32.19a19.1,19.1,0,0,0-1.08-1.63,1,1,0,0,0-.91-.48c-.8,0-1.63,0-2.48,0q-1.68,3-3.38,6c1,1.54,1.89,3,2.47,4a5.46,5.46,0,0,0,.51.72,4.22,4.22,0,0,0,3.15,1.44h5.45a.87.87,0,0,0,.88-.5"/>
                </g>
              </g>
            </svg>
          </div>
        }
        right={<GruppoUtility onThemeSelect={setTheme} />}
        heightClass="h-[70px]"
      />
      
      <div className="flex flex-1 overflow-hidden">
        <CollapsibleSidebar 
          className={cn(theme === 'blue' ? 'bg-black' : '')}
          items={sidebarItems} 
          collapsed={collapsed}
          onCollapsedChange={setCollapsed}
          header={
            <div className={cn("h-10 flex items-center w-full justify-start", !collapsed && "gap-3")}>
              {!collapsed && (
                <span className="text-white text-sm font-bold truncate">
                  MARIO ROSSI
                </span>
              )}
              <div className="w-10 h-10 shrink-0 rounded-full bg-gray-800 border border-white/10 flex items-center justify-center text-xs font-bold text-white">
                MR
              </div>
            </div>
          }
        />
        
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          <StandardPageLayout
            title="LIBRERIA SOURCEWORKS"
            subtitle="Playground di test"
            theme={theme}
            className="min-h-full h-auto overflow-auto"
          >
            <div className="p-6 space-y-8 w-full">
            <SectionCard title="Badge Menu Demo">
              <div className="p-10 bg-transparent border-0 rounded-xl flex justify-center">
                 <BadgeMenu items={menuItems} />
              </div>
            </SectionCard>

            <SectionCard title="UI Components">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                
                <Card>
                  <CardHeader>
                    <CardTitle>Buttons</CardTitle>
                    <CardDescription>Varianti dei bottoni</CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-wrap gap-2">
                    <Button>Default</Button>
                    <Button variant="secondary">Secondary</Button>
                    <Button variant="destructive">Destructive</Button>
                    <Button variant="outline">Outline</Button>
                    <Button variant="ghost">Ghost</Button>
                    <Button variant="link">Link</Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Inputs</CardTitle>
                    <CardDescription>Campi di input</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <Input placeholder="Default input" />
                    <Input type="password" placeholder="Password" />
                    <Input disabled placeholder="Disabled" />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Tabs</CardTitle>
                    <CardDescription>Navigazione a schede</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Tabs defaultValue="account" className="w-[400px]">
                      <TabsList>
                        <TabsTrigger value="account">Account</TabsTrigger>
                        <TabsTrigger value="password">Password</TabsTrigger>
                      </TabsList>
                      <TabsContent value="account">Make changes to your account here.</TabsContent>
                      <TabsContent value="password">Change your password here.</TabsContent>
                    </Tabs>
                  </CardContent>
                </Card>

              </div>
            </SectionCard>
          </div>
        </StandardPageLayout>
      </div>
    </div>
      <FooterDesktop 
        left={<span>© 2026</span>}
        center={<span>Center</span>}
        right={<span>Right</span>}
        heightClass="h-[70px]"
      />
    </div>
    </div>
  )
}

export default App
