'use client'

import { useState, useEffect } from 'react'
import { Bell, CheckCheck } from 'lucide-react'
import api from '@/lib/api'
import { useAuth } from '@/lib/AuthContext'
import Spinner from '@/components/Spinner'
import { Card, Button } from "@heroui/react"

export default function Notificaciones({ onCountChange }) {
    const { user } = useAuth()
    const [notifs, setNotifs] = useState([])
    const [loading, setLoading] = useState(true)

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
            const noLeidas = notifs.filter((n) => !n.leida && n._id !== id && n.id !== id).length
            if (onCountChange) onCountChange(noLeidas)
        } catch (err) {
            console.error("Error al marcar la notificación como leída:", err)
        }
    }

    if (loading) return <div className="flex justify-center py-8"><Spinner /></div>

    if (notifs.length === 0) {
        return <div className="text-center py-8 text-default-500 text-sm">Sin notificaciones.</div>
    }

    return (
        <div className="flex flex-col gap-3">
            {notifs.map((n) => {
                const id = n._id || n.id
                const fecha = n.fechaCreacion ? new Date(n.fechaCreacion).toLocaleString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : ''

                return (
                    <Card key={id} shadow="sm" className={n.leida ? "bg-default-50 opacity-80" : "bg-primary-50/50 border-primary-100 border"}>
                        <div className="flex flex-row items-start justify-between gap-3 py-3 px-4">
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
                                >
                                    Marcar como leída
                                </Button>
                            )}
                        </div>
                    </Card>
                )
            })}
        </div>
    )
}