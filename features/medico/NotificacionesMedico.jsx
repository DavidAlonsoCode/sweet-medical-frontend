'use client'

import { useState, useEffect } from 'react'
import { Bell, CheckCheck, CheckCircle2 } from 'lucide-react'
import api from '@/lib/api'
import { useAuth } from '@/lib/AuthContext'
import Spinner from '@/components/Spinner'
import { Card, Button } from "@heroui/react"

export default function NotificacionesMedico({ onCountChange }) {
    const { user } = useAuth()
    const [notifs, setNotifs] = useState([])
    const [loading, setLoading] = useState(true)
    const [filtro, setFiltro] = useState('todas') // 'todas' | 'no-leidas' | 'leidas'

    const cargar = async () => {
        if (!user?.identificador) return
        setLoading(true)
        try {
            const { data } = await api.get('/notificaciones', {
                params: { destinatario: user.identificador }
            })
            const lista = data.data || data || []
            setNotifs(lista)
            const noLeidas = lista.filter((n) => !n.leida).length
            if (onCountChange) onCountChange(noLeidas)
        } catch (err) {
            console.error("Error cargando notificaciones:", err);
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        cargar()
    }, [user])

    const marcarLeida = async (id) => {
        try {
            await api.patch(`/notificaciones/${id}`, { leida: true })
            setNotifs((prev) =>
                prev.map((n) => (n._id === id || n.id === id ? { ...n, leida: true } : n))
            )
            const updatedNotifs = notifs.map((n) => (n._id === id || n.id === id ? { ...n, leida: true } : n))
            const noLeidas = updatedNotifs.filter((n) => !n.leida).length
            if (onCountChange) onCountChange(noLeidas)
        } catch (err) {
            console.error("Error al marcar la notificación como leída:", err)
        }
    }

    const marcarTodasLeidas = async () => {
        const noLeidas = notifs.filter(n => !n.leida)
        if (noLeidas.length === 0) return
        setLoading(true)
        try {
            await Promise.all(
                noLeidas.map(n => api.patch(`/notificaciones/${n._id || n.id}`, { leida: true }))
            )
            await cargar()
        } catch (err) {
            console.error("Error al marcar todas las notificaciones como leídas:", err)
        } finally {
            setLoading(false)
        }
    }

    const unreadCount = notifs.filter(n => !n.leida).length

    const notifsFiltradas = notifs.filter(n => {
        if (filtro === 'leidas') return n.leida
        if (filtro === 'no-leidas') return !n.leida
        return true
    })

    if (loading && notifs.length === 0) return <div className="flex justify-center py-8"><Spinner /></div>

    return (
        <div className="flex flex-col gap-4">
            
            {/* Barra de Filtros y Acción Masiva */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-content1 p-2.5 border border-divider rounded-xl shadow-sm">
                <div className="flex gap-2">
                    <Button
                        size="sm"
                        variant={filtro === 'todas' ? 'solid' : 'flat'}
                        color={filtro === 'todas' ? 'primary' : 'default'}
                        onPress={() => setFiltro('todas')}
                        aria-pressed={filtro === 'todas'}
                    >
                        Todas ({notifs.length})
                    </Button>
                    <Button
                        size="sm"
                        variant={filtro === 'no-leidas' ? 'solid' : 'flat'}
                        color={filtro === 'no-leidas' ? 'primary' : 'default'}
                        onPress={() => setFiltro('no-leidas')}
                        aria-pressed={filtro === 'no-leidas'}
                    >
                        No leídas ({unreadCount})
                    </Button>
                    <Button
                        size="sm"
                        variant={filtro === 'leidas' ? 'solid' : 'flat'}
                        color={filtro === 'leidas' ? 'primary' : 'default'}
                        onPress={() => setFiltro('leidas')}
                        aria-pressed={filtro === 'leidas'}
                    >
                        Leídas ({notifs.length - unreadCount})
                    </Button>
                </div>
                
                {unreadCount > 0 && (
                    <Button
                        size="sm"
                        color="secondary"
                        variant="flat"
                        startContent={<CheckCircle2 size={15} />}
                        onPress={marcarTodasLeidas}
                        aria-label="Marcar todas las notificaciones como leídas"
                    >
                        Marcar todas como leídas
                    </Button>
                )}
            </div>

            {loading && <div className="flex justify-center py-4"><Spinner /></div>}

            {!loading && notifsFiltradas.length === 0 ? (
                <div className="text-center py-12 text-default-500 text-sm bg-content1 rounded-xl border border-divider">
                    No hay notificaciones {filtro === 'leidas' ? 'leídas' : filtro === 'no-leidas' ? 'no leídas' : ''}.
                </div>
            ) : (
                <div className="flex flex-col gap-3">
                    {notifsFiltradas.map((n) => {
                        const id = n._id || n.id
                        const fecha = n.fechaCreacion ? new Date(n.fechaCreacion).toLocaleString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : ''

                        return (
                            <Card key={id} shadow="sm" className={n.leida ? "bg-default-50/50 opacity-70" : "bg-primary-50/30 border-primary-100 border"}>
                                <div className="flex flex-row items-start justify-between gap-3 py-3.5 px-4">
                                    <div className="flex items-start gap-3">
                                        <div className={`mt-0.5 p-1.5 rounded-full ${n.leida ? 'bg-default-200 text-default-500' : 'bg-primary-100 text-primary'}`}>
                                            <Bell size={16} />
                                        </div>
                                        <div className="flex flex-col gap-1">
                                            <p className={`text-sm ${n.leida ? 'text-default-600' : 'text-foreground font-medium'}`}>{n.mensaje}</p>
                                            {fecha && <p className="text-xs text-default-400">{fecha}</p>}
                                        </div>
                                    </div>
                                    {!n.leida && (
                                        <Button
                                            size="sm"
                                            variant="light"
                                            color="primary"
                                            onPress={() => marcarLeida(id)}
                                            startContent={<CheckCheck size={16} />}
                                            className="shrink-0"
                                            aria-label={`Marcar como leída la notificación: ${n.mensaje}`}
                                        >
                                            Marcar como leída
                                        </Button>
                                    )}
                                </div>
                            </Card>
                        )
                    })}
                </div>
            )}
        </div>
    )
}