'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { CalendarDays, Bell } from 'lucide-react'
import { useAuth } from '@/lib/AuthContext'
import Navbar from '@/components/Navbar'
import AgendaMedico from '@/features/medico/AgendaMedico'
import NotificacionesMedico from '@/features/medico/NotificacionesMedico'
import Spinner from '@/components/Spinner'
import { Tabs, TabList, Tab, TabPanel } from '@heroui/react'

export default function MedicoPage() {
    const { user, loading } = useAuth()
    const router = useRouter()
    const [notifCount, setNotifCount] = useState(0)

    useEffect(() => {
        if (!loading && !user) router.replace('/login')
        if (!loading && user && user.rol !== 'MEDICO') router.replace('/paciente')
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

            <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-6 flex flex-col gap-5">
                <div>
                    <h1 className="text-lg font-semibold text-foreground">Hola, Dr. {user.nombre}</h1>
                    <p className="text-sm text-default-500">Panel del médico &mdash; Matrícula: {user.identificador}</p>
                </div>

                <Tabs
                    aria-label="Opciones del Panel Médico"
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
                        <Tab id="agenda">
                            <div className="flex items-center gap-2">
                                <CalendarDays size={16} />
                                <span>Mi agenda</span>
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
                    <TabPanel id="agenda">
                        <div className="pt-2">
                            <AgendaMedico />
                        </div>
                    </TabPanel>

                    <TabPanel id="notificaciones">
                        <div className="pt-2">
                            <NotificacionesMedico onCountChange={setNotifCount} />
                        </div>
                    </TabPanel>
                </Tabs>
            </main>
        </div>
    )
}