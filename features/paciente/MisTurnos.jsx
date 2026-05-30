'use client'

import { useState, useEffect, useCallback } from 'react'
import { Calendar, Clock, MapPin, User, X, CheckCircle, AlertCircle } from 'lucide-react'
import api from '@/lib/api'
import { useAuth } from '@/lib/AuthContext'
import Spinner from '@/components/Spinner'
import Paginacion from '@/features/turnos/Paginacion'
import { Card, Button, Chip } from "@heroui/react"

const estadoColor = {
    RESERVADO: 'primary',
    CONFIRMADO: 'success',
    REALIZADO: 'default',
    CANCELADO: 'danger',
}

export default function MisTurnos() {
    const { user } = useAuth()
    const [turnos, setTurnos] = useState([])
    const [meta, setMeta] = useState(null)
    const [page, setPage] = useState(1)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [cancelando, setCancelando] = useState(null)
    const [successMsg, setSuccessMsg] = useState('')

    const cargarTurnos = useCallback(async (p = 1) => {
        if (!user?.identificador) return
        setLoading(true)
        setError('')
        try {
            const { data } = await api.get(`/turnos`, {
                params: { pacienteDni: user.identificador, page: p, limit: 6 },
            })
            setTurnos(data.data || data)
            setMeta(data.meta || null)
            setPage(p)
        } catch (err) {
            setError(err.response?.data?.error || 'Error al cargar los turnos.')
        } finally {
            setLoading(false)
        }
    }, [user])

    useEffect(() => {
        cargarTurnos(1)
    }, [cargarTurnos])

    const handleCancelar = async (turnoId) => {
        setCancelando(turnoId)
        setSuccessMsg('')
        setError('')
        try {
            await api.delete(`/turnos/${turnoId}`)
            setSuccessMsg('Turno cancelado correctamente.')
            cargarTurnos(page)
        } catch (err) {
            setError(err.response?.data?.error || 'No se pudo cancelar el turno.')
        } finally {
            setCancelando(null)
        }
    }

    if (loading) return <div className="flex justify-center py-12"><Spinner size="lg" /></div>

    return (
        <div className="flex flex-col gap-4">
            {successMsg && (
                <div className="flex items-center gap-2 text-sm text-success-700 bg-success-50 p-3 rounded-medium">
                    <CheckCircle size={16} /> {successMsg}
                </div>
            )}
            {error && (
                <div className="flex items-center gap-2 text-sm text-danger-700 bg-danger-50 p-3 rounded-medium">
                    <AlertCircle size={16} /> {error}
                </div>
            )}

            {turnos.length === 0 ? (
                <div className="text-center py-12 text-default-500 text-sm">No tenés turnos registrados.</div>
            ) : (
                <div className="flex flex-col gap-3">
                    {turnos.map((t) => {
                        const id = t._id || t.id
                        const fechaHora = t.fechaHora ? new Date(t.fechaHora) : null
                        const puedeCancelar = t.estado === 'RESERVADO' || t.estado === 'CONFIRMADO'

                        return (
                            <Card key={id} className="w-full">
                                <div className="flex flex-row items-center justify-between gap-4 py-3 px-4">
                                    <div className="flex flex-col gap-1.5 text-sm">
                                        <div className="flex items-center gap-2 font-medium">
                                            <User size={16} className="text-default-500" />
                                            {t.medicoMatricula}
                                        </div>
                                        <div className="flex items-center gap-3 text-default-500">
                                            <span className="flex items-center gap-1"><Calendar size={14} />{fechaHora ? fechaHora.toLocaleDateString('es-AR') : '-'}</span>
                                            <span className="flex items-center gap-1"><Clock size={14} />{fechaHora ? fechaHora.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }) : '-'} hs</span>
                                        </div>
                                        {t.sede && (
                                            <div className="flex items-center gap-2 text-default-500">
                                                <MapPin size={14} /> <span>{t.sede.nombre}</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex flex-col items-end gap-2 shrink-0">
                                        <Chip size="sm" color={estadoColor[t.estado] || 'default'} variant="flat" className="capitalize">
                                            {t.estado.toLowerCase()}
                                        </Chip>
                                        {puedeCancelar && (
                                            <Button
                                                size="sm"
                                                color="danger"
                                                variant="light"
                                                isLoading={cancelando === id}
                                                onPress={() => handleCancelar(id)}
                                                startContent={cancelando !== id && <X size={14} />}
                                            >
                                                Cancelar
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </Card>
                        )
                    })}
                </div>
            )}
            <Paginacion meta={meta} onChangePage={cargarTurnos} />
        </div>
    )
}