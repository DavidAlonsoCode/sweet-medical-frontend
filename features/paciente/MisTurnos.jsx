'use client'

import { useState, useEffect, useCallback } from 'react'
import { Calendar, Clock, MapPin, User, X, CheckCircle, AlertCircle, List, CalendarDays } from 'lucide-react'
import api from '@/lib/api'
import { useAuth } from '@/lib/AuthContext'
import Spinner from '@/components/Spinner'
import Paginacion from '@/features/turnos/Paginacion'
import { Card, Button, Chip } from "@heroui/react"
import CalendarioTurnos from '@/features/turnos/CalendarioTurnos'
import ModalReprogramarTurno from '@/features/turnos/ModalReprogramarTurno'

const estadoColor = {
    RESERVADO: 'primary',
    CONFIRMADO: 'success',
    REALIZADO: 'default',
    CANCELADO: 'danger',
}

export default function MisTurnos() {
    const { user } = useAuth()
    const [vista, setVista] = useState('lista') // 'lista' | 'calendario'
    const [turnos, setTurnos] = useState([])
    const [meta, setMeta] = useState(null)
    const [page, setPage] = useState(1)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [cancelando, setCancelando] = useState(null)
    const [successMsg, setSuccessMsg] = useState('')
    
    const [currentMonth, setCurrentMonth] = useState(() => {
        const d = new Date()
        return new Date(d.getFullYear(), d.getMonth(), 1)
    })
    const [reprogramandoTurno, setReprogramandoTurno] = useState(null)

    // Cargar turnos en vista lista (Paginados, excluyendo cancelados por defecto)
    const cargarTurnosLista = useCallback(async (p = 1) => {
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

    // Cargar turnos en vista calendario (No paginados, filtrados por mes, incluyendo cancelados)
    const cargarTurnosCalendario = useCallback(async (monthDate) => {
        if (!user?.identificador) return
        setLoading(true)
        setError('')
        try {
            const year = monthDate.getFullYear()
            const month = monthDate.getMonth()
            const startOfMonth = new Date(year, month, 1, 0, 0, 0, 0).toISOString()
            const endOfMonth = new Date(year, month + 1, 0, 23, 59, 59, 999).toISOString()

            const { data } = await api.get('/turnos', {
                params: {
                    pacienteDni: user.identificador,
                    fechaDesde: startOfMonth,
                    fechaHasta: endOfMonth,
                    limit: 100,
                    estado: 'TODOS'
                }
            })
            setTurnos(data.data || data)
            setMeta(null)
        } catch (err) {
            setError(err.response?.data?.error || 'Error al cargar el calendario de turnos.')
        } finally {
            setLoading(false)
        }
    }, [user])

    // Efecto para cargar datos según la vista activa
    useEffect(() => {
        setSuccessMsg('')
        setError('')
        if (vista === 'lista') {
            cargarTurnosLista(1)
        } else {
            cargarTurnosCalendario(currentMonth)
        }
    }, [vista, currentMonth, cargarTurnosLista, cargarTurnosCalendario])

    const handleCancelar = async (turnoId) => {
        setCancelando(turnoId)
        setSuccessMsg('')
        setError('')
        try {
            await api.delete(`/turnos/${turnoId}`)
            setSuccessMsg('Turno cancelado correctamente.')
            if (vista === 'lista') {
                cargarTurnosLista(page)
            } else {
                cargarTurnosCalendario(currentMonth)
            }
        } catch (err) {
            setError(err.response?.data?.error || 'No se pudo cancelar el turno.')
        } finally {
            setCancelando(null)
        }
    }

    const refreshData = () => {
        if (vista === 'lista') {
            cargarTurnosLista(page)
        } else {
            cargarTurnosCalendario(currentMonth)
        }
    }

    return (
        <div className="flex flex-col gap-4">
            
            {/* Controladores de Vista */}
            <div className="flex justify-between items-center bg-content1 p-2.5 border border-divider rounded-xl shadow-sm mb-2">
                <span className="text-sm text-default-500 font-medium ml-1">
                    Visualización de Turnos
                </span>
                <div className="flex gap-2">
                    <Button
                        size="sm"
                        variant={vista === 'lista' ? 'solid' : 'flat'}
                        color={vista === 'lista' ? 'primary' : 'default'}
                        onPress={() => setVista('lista')}
                        startContent={<List size={14} />}
                    >
                        Lista
                    </Button>
                    <Button
                        size="sm"
                        variant={vista === 'calendario' ? 'solid' : 'flat'}
                        color={vista === 'calendario' ? 'primary' : 'default'}
                        onPress={() => setVista('calendario')}
                        startContent={<CalendarDays size={14} />}
                    >
                        Calendario
                    </Button>
                </div>
            </div>

            {successMsg && (
                <div className="flex items-center gap-2 text-sm text-success-700 bg-success-50 p-3 rounded-medium border border-success-200 animate-fade-in">
                    <CheckCircle size={16} /> {successMsg}
                </div>
            )}
            {error && (
                <div className="flex items-center gap-2 text-sm text-danger-700 bg-danger-50 p-3 rounded-medium border border-danger-200 animate-fade-in">
                    <AlertCircle size={16} /> {error}
                </div>
            )}

            {loading ? (
                <div className="flex justify-center py-12"><Spinner size="lg" /></div>
            ) : vista === 'calendario' ? (
                <CalendarioTurnos 
                    turnos={turnos} 
                    rol="PACIENTE" 
                    currentMonth={currentMonth}
                    onMonthChange={setCurrentMonth}
                    onRefresh={refreshData}
                />
            ) : turnos.length === 0 ? (
                <div className="text-center py-12 text-default-500 text-sm bg-content1 rounded-xl border border-divider">
                    No tenés turnos registrados.
                </div>
            ) : (
                <div className="flex flex-col gap-3">
                    {turnos.map((t) => {
                        const id = t._id || t.id
                        const fechaHora = t.fechaHora ? new Date(t.fechaHora) : null
                        const esFuturo = fechaHora && fechaHora > new Date()
                        const puedeCancelar = esFuturo && (t.estado === 'RESERVADO' || t.estado === 'CONFIRMADO')
                        const puedeReprogramar = esFuturo && (t.estado === 'RESERVADO' || t.estado === 'CONFIRMADO')

                        return (
                            <Card key={id} className="w-full">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-3.5 px-5">
                                    <div className="flex flex-col gap-1.5 text-sm">
                                        <div className="flex items-center gap-2 font-semibold text-foreground">
                                            <User size={16} className="text-primary" />
                                            Dr. {t.medicoMatricula}
                                        </div>
                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-default-500">
                                            <span className="flex items-center gap-1.5"><Calendar size={14} />{fechaHora ? fechaHora.toLocaleDateString('es-AR') : '-'}</span>
                                            <span className="flex items-center gap-1.5"><Clock size={14} />{fechaHora ? fechaHora.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }) : '-'} hs</span>
                                        </div>
                                        {t.especialidad && (
                                            <div className="text-xs text-default-400 font-medium">
                                                Especialidad: {t.especialidad.nombre}
                                            </div>
                                        )}
                                        {t.practica && (
                                            <div className="text-xs text-default-400 font-medium">
                                                Práctica: {t.practica.nombre}
                                            </div>
                                        )}
                                        {t.sede && (
                                            <div className="flex items-center gap-1.5 text-xs text-default-400">
                                                <MapPin size={13} className="text-default-400" /> <span>{t.sede.nombre}</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 shrink-0 border-t sm:border-t-0 pt-3 sm:pt-0 border-divider">
                                        <Chip size="sm" color={estadoColor[t.estado] || 'default'} variant="flat" className="capitalize font-semibold">
                                            {t.estado.toLowerCase()}
                                        </Chip>
                                        
                                        <div className="flex gap-2">
                                            {puedeReprogramar && (
                                                <Button
                                                    size="sm"
                                                    variant="flat"
                                                    onPress={() => setReprogramandoTurno(t)}
                                                >
                                                    Reprogramar
                                                </Button>
                                            )}
                                            {puedeCancelar && (
                                                <Button
                                                    size="sm"
                                                    color="danger"
                                                    variant="light"
                                                    isLoading={cancelando === id}
                                                    onPress={() => handleCancelar(id)}
                                                >
                                                    Cancelar
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        )
                    })}
                    <Paginacion meta={meta} onChangePage={cargarTurnosLista} />
                </div>
            )}

            {/* Modal de Reprogramación */}
            {reprogramandoTurno && (
                <ModalReprogramarTurno
                    turno={reprogramandoTurno}
                    rol="PACIENTE"
                    onClose={() => setReprogramandoTurno(null)}
                    onSuccess={() => {
                        setSuccessMsg('El turno se reprogramó exitosamente y requiere confirmación del médico.')
                        setReprogramandoTurno(null)
                        refreshData()
                    }}
                />
            )}
        </div>
    )
}