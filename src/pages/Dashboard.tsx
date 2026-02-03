import { StandardPageLayout } from '../sw-ui/StandardPageLayout'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card'
import { Input } from '../components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs'
import SectionCard from '../components/ui/SectionCard'
import { BadgeMenu, BadgeMenuLink, type BadgeMenuItem } from '../components/ui/BadgeMenu'
import { ChevronRight } from 'lucide-react'
import { useOutletContext } from 'react-router-dom'
import { ViewMode } from '../sw-ui/MainLayout'
import { useNavigate } from 'react-router-dom'

type ContextType = {
  theme: 'blue' | 'olive'
  viewMode: ViewMode
}

export default function Dashboard() {
  const { theme, viewMode } = useOutletContext<ContextType>()
  const navigate = useNavigate()

  const menuItems: BadgeMenuItem[] = [
    { key: 'dashboard', label: 'Dashboard Utente', onClick: () => console.log('Dashboard') },
    { key: 'cantieri', label: 'Cantieri', onClick: () => console.log('Cantieri') },
    { 
      key: 'menu', 
      label: 'Menu', 
      content: (
        <>
          <BadgeMenuLink onClick={() => navigate('/gantt')}>
            <span className="flex-1">Cronoprogramma</span>
            <ChevronRight className="w-3 h-3 opacity-50" />
          </BadgeMenuLink>
          <BadgeMenuLink onClick={() => navigate('/cme')}>
            <span className="flex-1">CME</span>
            <ChevronRight className="w-3 h-3 opacity-50" />
          </BadgeMenuLink>
           <BadgeMenuLink onClick={() => navigate('/model')}>
            <span className="flex-1">3D Model</span>
            <ChevronRight className="w-3 h-3 opacity-50" />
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
    <StandardPageLayout
      title="LIBRERIA SOURCEWORKS"
      subtitle="Playground di test"
      theme={theme}
      titleClassName={viewMode === 'tablet' ? 'TitoliTablet' : viewMode === 'mobile' ? 'TitoliMobile' : undefined}
      className="flex-1"
    >
      <div className="md:p-6 space-y-8 w-full">
        {/* Badge Menu Demo */}
        {viewMode === 'desktop' ? (
          <SectionCard title="BadgeMenu" contentClassName="md:p-0">
             <BadgeMenu items={menuItems} />
          </SectionCard>
        ) : (
          <div className="px-[10px] pb-6">
            <h1 className="text-base font-black text-white uppercase tracking-tight mb-2 break-words px-0">BadgeMenu</h1>
            <div className="bg-transparent border-0 rounded-xl flex justify-start">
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
  )
}
