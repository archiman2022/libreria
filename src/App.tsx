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
import { LayoutDashboard, Settings, FileText, User, ChevronRight, Palette, Monitor, Tablet, Smartphone, Menu, Bell, CircleHelp, LogOut } from 'lucide-react'
import { cn } from './lib/utils'

function App() {
  const [collapsed, setCollapsed] = useState(false)
  const [theme, setTheme] = useState<'blue' | 'olive'>('olive')
  const [viewMode, setViewMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop')
  const [containerWidth, setContainerWidth] = useState<string>('100%')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [showMobileThemeMenu, setShowMobileThemeMenu] = useState(false)

  const isMobile = viewMode === 'mobile'

  useEffect(() => {
    switch (viewMode) {
      case 'desktop':
        setContainerWidth('100%')
        setMobileMenuOpen(false)
        break
      case 'tablet':
        setContainerWidth('820px')
        setMobileMenuOpen(false)
        break
      case 'mobile':
        setContainerWidth('402px')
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
          "flex flex-col flex-1 min-h-0 bg-[#050505] transition-all duration-300 ease-in-out shadow-2xl relative border-x border-white/5 no-scrollbar",
          viewMode !== 'desktop' && "my-4 rounded-xl border border-white/10 overflow-hidden"
        )}
        style={{ width: containerWidth, maxWidth: '100%' }}
      >
      <HeaderDesktop 
        className="bg-black border-b border-white/10 shrink-0"
        left={
          <div className="flex items-center gap-4 pl-3">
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
        right={
          !isMobile ? <GruppoUtility onThemeSelect={setTheme} /> : (
            <div className="flex items-center gap-2">
              <button 
                className="text-white hover:text-gray-300 transition-colors relative mr-2"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 flex h-3 w-3 items-center justify-center rounded-full bg-[#e30613] text-[8px] font-bold text-white">
                  2
                </span>
              </button>
              <button 
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="text-white p-2 hover:bg-white/10 rounded-md mr-2"
              >
                <Menu className="w-6 h-6" />
              </button>
            </div>
          )
        }
        heightClass="h-[70px]"
      />

      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar">
        <div className="min-h-full flex flex-col">
          <div className="flex flex-1 relative">
            {/* Mobile Sidebar Overlay */}
            {isMobile && mobileMenuOpen && (
              <div 
                className="absolute inset-0 bg-black/50 z-40"
                onClick={() => setMobileMenuOpen(false)}
              />
            )}

            {/* Mobile Sidebar */}
            {isMobile && (
              <div className={cn(
                "absolute top-0 right-0 h-full w-[280px] z-50 transform transition-transform duration-300 ease-in-out border-l border-white/10 flex flex-col shadow-2xl",
                theme === 'blue' ? 'bg-black' : 'bg-[#2a363b]',
                mobileMenuOpen ? "translate-x-0" : "translate-x-full"
              )}>
                {/* Mobile Menu Content */}
                <div className="p-6 flex flex-col gap-6">
                  <div className="flex items-center gap-3 pb-6 border-b border-white/10">
                    <div className="w-10 h-10 shrink-0 rounded-full bg-gray-800 border border-white/10 flex items-center justify-center text-xs font-bold text-white">
                      MR
                    </div>
                    <div className="flex flex-col">
                      <span className="text-white font-bold">MARIO ROSSI</span>
                      <span className="text-gray-400 text-xs">Utente</span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    {sidebarItems.map((item) => (
                      <a 
                        key={item.key}
                        href={item.to}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center gap-3 text-gray-300 hover:text-white py-2"
                      >
                        {item.icon}
                        <span>{item.label}</span>
                      </a>
                    ))}
                  </div>

                  <div className="mt-auto border-t border-white/10 pt-6 flex flex-col gap-4">
                    <button 
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 text-gray-300 hover:text-white py-2"
                    >
                      <CircleHelp className="w-5 h-5" />
                      <span>Aiuto</span>
                    </button>

                    <div className="flex flex-col gap-2">
                      <button 
                        onClick={() => setShowMobileThemeMenu(!showMobileThemeMenu)}
                        className="flex items-center gap-3 text-gray-300 hover:text-white py-2 justify-between w-full"
                      >
                        <div className="flex items-center gap-3">
                          <Palette className="w-5 h-5" />
                          <span>Tema</span>
                        </div>
                        <ChevronRight className={cn("w-4 h-4 transition-transform", showMobileThemeMenu ? "rotate-90" : "")} />
                      </button>

                      {showMobileThemeMenu && (
                        <div className="pl-8 flex flex-col gap-2">
                          <button 
                            onClick={() => setTheme('blue')}
                            className={cn("text-sm text-left py-1", theme === 'blue' ? "text-white font-bold" : "text-gray-400")}
                          >
                            Blue
                          </button>
                          <button 
                            onClick={() => setTheme('olive')}
                            className={cn("text-sm text-left py-1", theme === 'olive' ? "text-white font-bold" : "text-gray-400")}
                          >
                            Olive
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="h-px bg-white/10" />

                    <button
                      onClick={() => {
                        console.log('Profilo')
                        setMobileMenuOpen(false)
                      }}
                      className="flex items-center gap-3 text-gray-300 hover:text-white py-2"
                    >
                      <User className="w-5 h-5" />
                      <span>Profilo</span>
                    </button>

                    <button
                      onClick={() => {
                        console.log('Esci')
                        setMobileMenuOpen(false)
                      }}
                      className="flex items-center gap-3 text-gray-300 hover:text-white py-2"
                    >
                      <LogOut className="w-5 h-5" />
                      <span>Esci</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Desktop/Tablet Sidebar */}
            {!isMobile && (
              <CollapsibleSidebar 
                className={cn(theme === 'blue' ? 'bg-black' : '', 'sticky top-0 shrink-0', viewMode === 'tablet' ? 'h-[calc(100vh-102px)]' : 'h-[calc(100vh-70px)]')}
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
            )}

            <div className="flex-1 min-h-0">
              <StandardPageLayout
                title="LIBRERIA SOURCEWORKS"
                subtitle="Playground di test"
                theme={theme}
                titleClassName={viewMode === 'tablet' ? 'TitoliTablet' : viewMode === 'mobile' ? 'TitoliMobile' : undefined}
                className="flex-none"
              >
                <div className="md:p-6 space-y-8 w-full">
            {/* Badge Menu Demo */}
            {viewMode === 'desktop' ? (
              <SectionCard title="Badge Menu Demo">
                <div className="p-4 md:p-10 bg-transparent border-0 rounded-xl flex justify-center">
                   <BadgeMenu items={menuItems} />
                </div>
              </SectionCard>
            ) : (
              <div className="px-[10px] pb-6">
                <h1 className="text-base font-black text-white uppercase tracking-tight mb-2 break-words px-0">Badge Menu Demo</h1>
                <div className="bg-transparent border-0 rounded-xl flex justify-center">
                   <BadgeMenu items={menuItems} />
                </div>
              </div>
            )}

            {/* UI Components */}
            {viewMode === 'desktop' ? (
              <SectionCard title="UI Components">
                <div className="flex flex-col gap-6 auto-rows-fr">
                  
                  <Card className="flex flex-col lg:flex-col gap-0 lg:gap-0">
                    <CardHeader className="w-full shrink-0">
                      <CardTitle>Buttons</CardTitle>
                      <CardDescription>Varianti dei bottoni</CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-wrap gap-2 w-full pt-0">
                      <Button>Default</Button>
                      <Button variant="secondary">Secondary</Button>
                      <Button variant="destructive">Destructive</Button>
                      <Button variant="outline">Outline</Button>
                      <Button variant="ghost">Ghost</Button>
                      <Button variant="link">Link</Button>
                    </CardContent>
                  </Card>

                  <Card className="flex flex-col lg:flex-col gap-0 lg:gap-0">
                    <CardHeader className="w-full shrink-0">
                      <CardTitle>Inputs</CardTitle>
                      <CardDescription>Campi di input</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2 w-full pt-0">
                      <Input placeholder="Default input" />
                      <Input type="password" placeholder="Password" />
                      <Input disabled placeholder="Disabled" />
                    </CardContent>
                  </Card>

                  <Card className="flex flex-col lg:flex-col gap-0 lg:gap-0">
                    <CardHeader className="w-full shrink-0">
                      <CardTitle>Tabs</CardTitle>
                      <CardDescription>Navigazione a schede</CardDescription>
                    </CardHeader>
                    <CardContent className="w-full pt-0">
                      <Tabs defaultValue="account" className="w-full">
                        <TabsList className="w-full h-auto flex-wrap gap-1 bg-transparent border border-white/10 p-1">
                          <TabsTrigger value="account" className="flex-1 min-w-[120px]">Account</TabsTrigger>
                          <TabsTrigger value="password" className="flex-1 min-w-[120px]">Password</TabsTrigger>
                        </TabsList>
                        <TabsContent value="account">Make changes to your account here.</TabsContent>
                        <TabsContent value="password">Change your password here.</TabsContent>
                      </Tabs>
                    </CardContent>
                  </Card>

                </div>
              </SectionCard>
            ) : (
              <div className="px-[10px] space-y-6 pb-6">
                <h1 className="text-base font-black text-white uppercase tracking-tight mb-2 break-words px-0">UI Components</h1>
                
                <Card className="flex flex-col sm:flex-row gap-0 sm:gap-6">
                  <CardHeader className="sm:w-1/3 shrink-0">
                    <CardTitle>Buttons</CardTitle>
                    <CardDescription>Varianti dei bottoni</CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-wrap gap-2 sm:w-2/3 pt-0 sm:pt-6">
                    <Button>Default</Button>
                    <Button variant="secondary">Secondary</Button>
                    <Button variant="destructive">Destructive</Button>
                    <Button variant="outline">Outline</Button>
                    <Button variant="ghost">Ghost</Button>
                    <Button variant="link">Link</Button>
                  </CardContent>
                </Card>

                <Card className="flex flex-col sm:flex-row gap-0 sm:gap-6">
                  <CardHeader className="sm:w-1/3 shrink-0">
                    <CardTitle>Inputs</CardTitle>
                    <CardDescription>Campi di input</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2 sm:w-2/3 pt-0 sm:pt-6">
                    <Input placeholder="Default input" />
                    <Input type="password" placeholder="Password" />
                    <Input disabled placeholder="Disabled" />
                  </CardContent>
                </Card>

                <Card className="flex flex-col sm:flex-row gap-0 sm:gap-6">
                  <CardHeader className="sm:w-1/3 shrink-0">
                    <CardTitle>Tabs</CardTitle>
                    <CardDescription>Navigazione a schede</CardDescription>
                  </CardHeader>
                  <CardContent className="sm:w-2/3 pt-0 sm:pt-6">
                    <Tabs defaultValue="account" className="w-full">
                      <TabsList className="w-full h-auto flex-wrap gap-1 bg-transparent border border-white/10 p-1">
                        <TabsTrigger value="account" className="flex-1 min-w-[120px]">Account</TabsTrigger>
                        <TabsTrigger value="password" className="flex-1 min-w-[120px]">Password</TabsTrigger>
                      </TabsList>
                      <TabsContent value="account">Make changes to your account here.</TabsContent>
                      <TabsContent value="password">Change your password here.</TabsContent>
                    </Tabs>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
                </StandardPageLayout>

                <div className="flex-1" />
              </div>
            </div>

            <FooterDesktop 
              className="shrink-0"
              left={<span>© 2026</span>}
              center={<span>Center</span>}
              right={<span>Right</span>}
              heightClass="h-[70px]"
            />
          </div>
      </div>

    </div>
    </div>
  )
}

export default App
