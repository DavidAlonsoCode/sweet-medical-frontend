'use client'

import { useState, useEffect, useCallback } from 'react'
import { Calendar, Clock, User, CheckCircle, AlertCircle, Filter } from 'lucide-react'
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

export default function AgendaMedico() {
    const { user } = useAuth()
    const [turnos, setTurnos] = useState([])
    const [meta, setMeta] = useState(null)
    const [page, setPage] = useState(1)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [successMsg, setSuccessMsg] = useState('')
    const [filtroEstado, setFiltroEstado] = useState('')
    const [accionando, setAccionando] = useState(null)

    const cargarTurnos = useCallback(async (p = 1) => {
        if (!user?.identificador) return
        setLoading(true)
        setError('')
        try {
            const params = { page: p, limit: 8 }
            if (filtroEstado) params.estado = filtroEstado
            const { data } = await api.get('/turnos', { params: { ...params, medicoMatricula: user.identificador } })
            setTurnos(data.data || data)
            setMeta(data.meta || null)
            setPage(p)
        } catch (err) {
            setError(err.response?.data?.error || 'Error al cargar la agenda.')
        } finally {
            setLoading(false)
        }
    }, [user, filtroEstado])

    useEffect(() => {
        cargarTurnos(1)
    }, [cargarTurnos])

    const cambiarEstadoTurno = async (id, nuevoEstado, mensajeExito) => {
        setAccionando(id)
        setSuccessMsg('')
        setError('')
        try {
            await api.patch(`/turnos/${id}`, { estado: nuevoEstado })
            setSuccessMsg(mensajeExito)
            cargarTurnos(page)
        } catch (err) {
            setError(err.response?.data?.message || err.response?.data?.error || `Error al actualizar el turno a ${nuevoEstado}.`)
        } finally {
            setAccionando(null)
        }
    }

    return (
        <div className="flex flex-col gap-4">
            {/* Filtro de estado mejorado */}
            <div className="flex flex-wrap items-center gap-3">
                <Filter size={16} className="text-default-500" />
                <span className="text-sm text-default-500 mr-2">Filtrar por:</span>
                {['', 'RESERVADO', 'CONFIRMADO', 'REALIZADO', 'CANCELADO'].map((e) => {
                    const isActive = filtroEstado === e;
                    return (
                        <Button
                            key={e}
                            size="sm"
                            variant={isActive ? "solid" : "flat"}
                            color={isActive ? "primary" : "default"}
                            onPress={() => setFiltroEstado(e)}
                            className={`
                                capitalize transition-all duration-200 border-2
                                ${isActive
                                ? 'border-primary-500 shadow-md scale-105 font-bold'
                                : 'border-transparent opacity-80 hover:opacity-100'}
                            `}
                        >
                            {e?.toLowerCase() || 'Todos'}
                        </Button>
                    );
                })}
            </div>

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

            {loading ? (
                <div className="flex justify-center py-12"><Spinner size="lg" /></div>
            ) : turnos.length === 0 ? (
                <div className="text-center py-12 text-default-500 text-sm">No hay turnos en la agenda.</div>
            ) : (
                <div className="flex flex-col gap-3">
                    {turnos.map((t) => {
                        const id = t._id || t.id
                        const fechaHora = t.fechaHora ? new Date(t.fechaHora) : null

                        return (
                            <Card key={id} className="w-full">
                                <div className="flex flex-row items-center justify-between gap-4 py-3 px-4">
                                    <div className="flex flex-col gap-1 text-sm">
                                        <div className="flex items-center gap-2 font-medium">
                                            <User size={16} className="text-default-500" />
                                            DNI: {t.pacienteDni}
                                        </div>
                                        <div className="flex items-center gap-3 text-default-500">
                                            <span className="flex items-center gap-1"><Calendar size={14} />{fechaHora ? fechaHora.toLocaleDateString('es-AR') : '-'}</span>
                                            <span className="flex items-center gap-1"><Clock size={14} />{fechaHora ? fechaHora.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }) : '-'} hs</span>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 shrink-0">
                                        <Chip size="sm" color={estadoColor[t.estado] || 'default'} variant="flat" className="capitalize">
                                            {t.estado.toLowerCase()}
                                        </Chip>

                                        {t.estado === 'RESERVADO' && (
                                            <Button size="sm" color="primary" isLoading={accionando === id} onPress={() => cambiarEstadoTurno(id, 'CONFIRMADO', 'Turno confirmado.')}>
                                                Confirmar
                                            </Button>
                                        )}
                                        {t.estado === 'CONFIRMADO' && (
                                            <Button size="sm" color="secondary" variant="flat" isLoading={accionando === id} onPress={() => cambiarEstadoTurno(id, 'REALIZADO', 'Turno marcado como realizado.')}>
                                                Realizado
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