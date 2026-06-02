'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { CalendarPlus, CalendarDays, Bell } from 'lucide-react'
import { useAuth } from '@/lib/AuthContext'
import Navbar from '@/components/Navbar'
import BuscadorTurnos from '@/features/turnos/BuscadorTurnos'
import MisTurnos from '@/features/paciente/MisTurnos'
import Notificaciones from '@/features/paciente/Notificaciones'
import Spinner from '@/components/Spinner'
import { Tabs, TabList, Tab, TabPanel } from '@heroui/react'

export default function PacientePage() {
    const { user, loading } = useAuth()
    const router = useRouter()
    const [notifCount, setNotifCount] = useState(0)

    useEffect(() => {
        if (!loading && !user) router.replace('/login')
        if (!loading && user && user.rol !== 'PACIENTE') router.replace('/medico')
    }, [user, loading, router])

    if (loading || !user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <Spinner size="lg" />
            </div>
        )
    }

    return (
        <div className="min-h-screen flex flex-col">
            <Navbar notifCount={notifCount} />

            <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-6 flex flex-col gap-5">
                <div>
                    <h1 className="text-lg font-semibold text-foreground">Hola, {user.nombre}</h1>
                    <p className="text-sm text-default-500">Panel del paciente</p>
                </div>

                <Tabs
                    aria-label="Opciones del Panel Paciente"
                    color="primary"
                    variant="underlined"
                    classNames={{
                        tabList: "gap-6 w-full relative rounded-none p-0 border-b border-divider",
                        cursor: "w-full bg-primary",
                        tab: "max-w-fit px-0 h-12",
                    }}
                >
                    {/* Lista de Pestañas (Botones superiores) */}
                    <TabList>
                        <Tab id="buscar">
                            <div className="flex items-center gap-2">
                                <CalendarPlus size={16} />
                                <span>Buscar turnos</span>
                            </div>
                        </Tab>

                        <Tab id="mis-turnos">
                            <div className="flex items-center gap-2">
                                <CalendarDays size={16} />
                                <span>Mis turnos</span>
                            </div>
                        </Tab>

                        <Tab id="notificaciones">
                            <div className="flex items-center gap-2">
                                <Bell size={16} />
                                <span>Notificaciones</span>
                                {notifCount > 0 && (
                                    <span className="bg-danger text-danger-foreground text-[10px] font-bold rounded-full min-w-4 h-4 px-1 flex items-center justify-center">
                                        {notifCount > 9 ? '9+' : notifCount}
                                    </span>
                                )}
                            </div>
                        </Tab>
                    </TabList>

                    {/* Contenido de cada Pestaña */}
                    <TabPanel id="buscar">
                        <div className="pt-2">
                            <BuscadorTurnos />
                        </div>
                    </TabPanel>

                    <TabPanel id="mis-turnos">
                        <div className="pt-2">
                            <MisTurnos />
                        </div>
                    </TabPanel>

                    <TabPanel id="notificaciones">
                        <div className="pt-2">
                            <Notificaciones onCountChange={setNotifCount} />
                        </div>
                    </TabPanel>
                </Tabs>
            </main>
        </div>
    )
}