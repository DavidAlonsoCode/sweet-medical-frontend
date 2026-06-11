'use client'

import { useState, useEffect, useCallback } from 'react'
import { Calendar, Clock, User, CheckCircle, AlertCircle, Filter, List, CalendarDays } from 'lucide-react'
import api from '@/lib/api'
import { useAuth } from '@/lib/AuthContext'
import Spinner from '@/components/Spinner'
import Paginacion from '@/features/turnos/Paginacion'
import { Card, Button, Chip } from "@heroui/react"
import CalendarioTurnos from '@/features/turnos/CalendarioTurnos'
import ModalReprogramarTurno from '@/features/turnos/ModalReprogramarTurno'
import ModalHistorialPaciente from '@/features/medico/ModalHistorialPaciente'

const estadoColor = {
    RESERVADO: 'primary',
    CONFIRMADO: 'success',
    REALIZADO: 'default',
    CANCELADO: 'danger',
}

export default function AgendaMedico() {
    const { user } = useAuth()
    const [vista, setVista] = useState('lista') // 'lista' | 'calendario'
    const [turnos, setTurnos] = useState([])
    const [meta, setMeta] = useState(null)
    const [page, setPage] = useState(1)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [successMsg, setSuccessMsg] = useState('')
    const [filtroEstado, setFiltroEstado] = useState('')
    const [accionando, setAccionando] = useState(null)
    
    const [currentMonth, setCurrentMonth] = useState(() => {
        const d = new Date()
        return new Date(d.getFullYear(), d.getMonth(), 1)
    })
    const [reprogramandoTurno, setReprogramandoTurno] = useState(null)
    const [verHistorialPacienteDni, setVerHistorialPacienteDni] = useState(null)
    const [pacientesNombres, setPacientesNombres] = useState({})

    useEffect(() => {
        const dnis = [...new Set(turnos.map(t => t.pacienteDni).filter(Boolean))]
        dnis.forEach(async (dni) => {
            if (pacientesNombres[dni]) return
            try {
                const { data } = await api.get(`/pacientes/${dni}`)
                if (data && data.nombre) {
                    setPacientesNombres(prev => ({ ...prev, [dni]: data.nombre }))
                }
            } catch (err) {
                console.error(`Error fetching patient name for ${dni} in AgendaMedico:`, err)
            }
        })
    }, [turnos])

    // Cargar turnos en vista lista (Paginados y filtrados por estado)
    const cargarTurnosLista = useCallback(async (p = 1) => {
        if (!user?.identificador) return
        setLoading(true)
        setError('')
        try {
            const params = { page: p, limit: 8, medicoMatricula: user.identificador }
            if (filtroEstado) params.estado = filtroEstado
            const { data } = await api.get('/turnos', { params })
            setTurnos(data.data || data)
            setMeta(data.meta || null)
            setPage(p)
        } catch (err) {
            setError(err.response?.data?.error || 'Error al cargar la agenda.')
        } finally {
            setLoading(false)
        }
    }, [user, filtroEstado])

    // Cargar turnos en vista calendario (Filtrados por mes, todos los estados)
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
                    medicoMatricula: user.identificador,
                    fechaDesde: startOfMonth,
                    fechaHasta: endOfMonth,
                    limit: 100,
                    estado: 'TODOS'
                }
            })
            setTurnos(data.data || data)
            setMeta(null)
        } catch (err) {
            setError(err.response?.data?.error || 'Error al cargar el calendario de agenda.')
        } finally {
            setLoading(false)
        }
    }, [user])

    // Efecto para cargar según la vista activa
    useEffect(() => {
        setSuccessMsg('')
        setError('')
        if (vista === 'lista') {
            cargarTurnosLista(1)
        } else {
            cargarTurnosCalendario(currentMonth)
        }
    }, [vista, currentMonth, filtroEstado, cargarTurnosLista, cargarTurnosCalendario])

    const cambiarEstadoTurno = async (id, nuevoEstado, mensajeExito) => {
        setAccionando(id)
        setSuccessMsg('')
        setError('')
        try {
            await api.patch(`/turnos/${id}`, { estado: nuevoEstado })
            setSuccessMsg(mensajeExito)
            refreshData()
        } catch (err) {
            setError(err.response?.data?.message || err.response?.data?.error || `Error al actualizar el turno a ${nuevoEstado}.`)
        } finally {
            setAccionando(null)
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
            <div className="flex justify-between items-center bg-content1 p-2.5 border border-divider rounded-xl shadow-sm">
                <span className="text-sm text-default-500 font-medium ml-1">
                    Visualización de Agenda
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
                <div className="flex items-center gap-2.5 bg-emerald-500/10 border border-emerald-500/20 p-3.5 rounded-xl animate-fade-in" role="status">
                    <CheckCircle size={18} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-emerald-700 dark:text-emerald-300 font-semibold text-sm">{successMsg}</span>
                </div>
            )}
            {error && (
                <div className="flex items-center gap-2.5 bg-red-500/10 border border-red-500/20 p-3.5 rounded-xl animate-fade-in" role="alert">
                    <AlertCircle size={18} className="shrink-0 text-red-600 dark:text-red-400" />
                    <span className="text-red-700 dark:text-red-300 font-semibold text-sm">{error}</span>
                </div>
            )}

            {/* Renderizado Condicional de Vistas */}
            {loading ? (
                <div className="flex justify-center py-12"><Spinner size="lg" /></div>
            ) : vista === 'calendario' ? (
                <CalendarioTurnos 
                    turnos={turnos}
                    rol="MEDICO"
                    currentMonth={currentMonth}
                    onMonthChange={setCurrentMonth}
                    onRefresh={refreshData}
                />
            ) : (
                <div className="flex flex-col gap-4">
                    {/* Filtro de estado para la vista lista */}
                    <div className="flex flex-wrap items-center gap-3 bg-content1/50 p-3 rounded-xl border border-divider">
                        <Filter size={16} className="text-default-500" />
                        <span className="text-xs text-default-500 mr-2">Filtrar lista por:</span>
                        {['', 'RESERVADO', 'CONFIRMADO', 'REALIZADO', 'CANCELADO'].map((e) => {
                            const isActive = filtroEstado === e;
                            return (
                                <Button
                                    key={e}
                                    size="sm"
                                    variant={isActive ? "solid" : "flat"}
                                    color={isActive ? "primary" : "default"}
                                    onPress={() => setFiltroEstado(e)}
                                    aria-pressed={isActive}
                                    className={`
                                        capitalize transition-all duration-200 text-xs h-7 px-3
                                        ${isActive ? 'font-bold' : 'opacity-80'}
                                    `}
                                >
                                    {e?.toLowerCase() || 'Todos'}
                                </Button>
                            );
                        })}
                    </div>

                    {turnos.length === 0 ? (
                        <div className="text-center py-12 text-default-500 text-sm bg-content1 rounded-xl border border-divider">
                            No hay turnos registrados en la lista.
                        </div>
                    ) : (
                        <div className="flex flex-col gap-3">
                            {turnos.map((t) => {
                                const id = t._id || t.id
                                const fechaHora = t.fechaHora ? new Date(t.fechaHora) : null
                                const esFuturo = fechaHora && fechaHora > new Date()
                                const puedeConfirmar = t.estado === 'RESERVADO'
                                const puedeCompletar = t.estado === 'CONFIRMADO'
                                const puedeReprogramar = esFuturo && (t.estado === 'RESERVADO' || t.estado === 'CONFIRMADO')
                                const puedeCancelar = t.estado === 'RESERVADO' || t.estado === 'CONFIRMADO'

                                return (
                                    <Card key={id} className="w-full">
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-3.5 px-5">
                                            <div className="flex flex-col gap-1 text-sm">
                                                <div className="flex items-center gap-2 font-semibold text-foreground">
                                                    <User size={16} className="text-primary" />
                                                    Paciente: {pacientesNombres[t.pacienteDni] || t.pacienteDni}
                                                </div>
                                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-default-500">
                                                    <span className="flex items-center gap-1.5"><Calendar size={14} />{fechaHora ? fechaHora.toLocaleDateString('es-AR') : '-'}</span>
                                                    <span className="flex items-center gap-1.5"><Clock size={14} />{fechaHora ? fechaHora.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }) : '-'} hs</span>
                                                </div>
                                                {t.especialidad ? (
                                                    <div className="text-xs text-default-400 font-medium">
                                                        Especialidad: {t.especialidad.nombre}
                                                    </div>
                                                ) : t.practica ? (
                                                    <div className="text-xs text-default-400 font-medium">
                                                        Práctica: {t.practica.nombre}
                                                    </div>
                                                ) : null}
                                                {t.sede && (
                                                    <div className="text-xs text-default-400">
                                                        Sede: {t.sede.nombre}
                                                    </div>
                                                )}
                                            </div>

                                            <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 shrink-0 border-t sm:border-t-0 pt-3 sm:pt-0 border-divider">
                                                <Chip size="sm" color={estadoColor[t.estado] || 'default'} variant="flat" className="capitalize font-semibold">
                                                    {t.estado.toLowerCase()}
                                                </Chip>

                                                <div className="flex gap-2">
                                                    {puedeConfirmar && (
                                                        <Button 
                                                            size="sm" 
                                                            isLoading={accionando === id} 
                                                            onPress={() => cambiarEstadoTurno(id, 'CONFIRMADO', 'Turno confirmado.')}
                                                            className="border border-primary bg-primary/10 hover:bg-primary hover:text-white text-primary transition-all duration-200 shadow-sm font-medium"
                                                            aria-label={`Confirmar turno de paciente ${pacientesNombres[t.pacienteDni] || t.pacienteDni} el ${fechaHora ? fechaHora.toLocaleDateString('es-AR') : ''}`}
                                                        >
                                                            Confirmar
                                                        </Button>
                                                    )}
                                                    {puedeCompletar && (
                                                        <Button 
                                                            size="sm" 
                                                            isLoading={accionando === id} 
                                                            onPress={() => cambiarEstadoTurno(id, 'REALIZADO', 'Turno marcado como realizado.')}
                                                            className="border border-secondary bg-secondary/10 hover:bg-secondary hover:text-white text-secondary transition-all duration-200 shadow-sm font-medium"
                                                            aria-label={`Marcar como realizado turno de paciente ${pacientesNombres[t.pacienteDni] || t.pacienteDni} el ${fechaHora ? fechaHora.toLocaleDateString('es-AR') : ''}`}
                                                        >
                                                            Realizado
                                                        </Button>
                                                    )}
                                                    {puedeReprogramar && (
                                                        <Button
                                                            size="sm"
                                                            onPress={() => setReprogramandoTurno(t)}
                                                            className="border border-default-300 hover:border-primary hover:bg-primary hover:text-white transition-all duration-200 shadow-sm font-medium"
                                                            aria-label={`Reprogramar turno de paciente ${pacientesNombres[t.pacienteDni] || t.pacienteDni} el ${fechaHora ? fechaHora.toLocaleDateString('es-AR') : ''}`}
                                                        >
                                                            Reprogramar
                                                        </Button>
                                                    )}
                                                    {puedeCancelar && (
                                                        <Button
                                                            size="sm"
                                                            isLoading={accionando === id}
                                                            onPress={() => cambiarEstadoTurno(id, 'CANCELADO', 'Turno cancelado.')}
                                                            className="border border-danger bg-danger/10 hover:bg-danger hover:text-white text-danger transition-all duration-200 shadow-sm font-medium"
                                                            aria-label={`Cancelar turno de paciente ${pacientesNombres[t.pacienteDni] || t.pacienteDni} el ${fechaHora ? fechaHora.toLocaleDateString('es-AR') : ''}`}
                                                        >
                                                            Cancelar
                                                        </Button>
                                                    )}
                                                    <Button
                                                        size="sm"
                                                        onPress={() => setVerHistorialPacienteDni(t.pacienteDni)}
                                                        className="border border-primary bg-primary/10 hover:bg-primary hover:text-white text-primary transition-all duration-200 shadow-sm font-medium"
                                                        aria-label={`Ver historial del paciente ${pacientesNombres[t.pacienteDni] || t.pacienteDni}`}
                                                    >
                                                        Historial
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    </Card>
                                )
                            })}
                            <Paginacion meta={meta} onChangePage={cargarTurnosLista} />
                        </div>
                    )}
                </div>
            )}

            {/* Modal de Reprogramación para el Médico */}
            {reprogramandoTurno && (
                <ModalReprogramarTurno
                    turno={reprogramandoTurno}
                    rol="MEDICO"
                    onClose={() => setReprogramandoTurno(null)}
                    onSuccess={() => {
                        setSuccessMsg('El turno del paciente se reprogramó y se confirmó exitosamente.')
                        setReprogramandoTurno(null)
                        refreshData()
                    }}
                />
            )}

            {/* Modal de Historial de Paciente */}
            {verHistorialPacienteDni && (
                <ModalHistorialPaciente
                    pacienteDni={verHistorialPacienteDni}
                    onClose={() => setVerHistorialPacienteDni(null)}
                />
            )}
        </div>
    )
}