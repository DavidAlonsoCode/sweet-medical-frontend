'use client'

import { useState } from 'react'
import { AlertCircle, ArrowUpDown } from 'lucide-react'
import api from '@/lib/api'
import { useAuth } from '@/lib/AuthContext'
import FiltrosTurnos from './FiltrosTurnos'
import TurnoCard from './TurnoCard'
import Paginacion from './Paginacion'
import ModalConfirmarTurno from './ModalConfirmarTurno'
import Spinner from '@/components/Spinner'
import { Button } from '@heroui/react'

const FILTROS_INICIALES = {
    medicoMatricula: '',
    especialidad: '',
    practica: '',
    sede: '',
    fechaDesde: '',
    fechaHasta: '',
}

export default function BuscadorTurnos() {
    const { user } = useAuth()
    const [filtros, setFiltros] = useState(FILTROS_INICIALES)
    const [sortBy, setSortBy] = useState('fecha')
    const [order, setOrder] = useState('asc')
    const [page, setPage] = useState(1)
    const [resultado, setResultado] = useState(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [turnoSeleccionado, setTurnoSeleccionado] = useState(null)
    const [successMsg, setSuccessMsg] = useState('')

    const buscar = async (newPage = 1) => {
        if (!user?.identificador) return
        setLoading(true)
        setError('')
        setSuccessMsg('')
        try {
            const params = {
                pacienteDni: user.identificador,
                sortBy,
                order,
                page: newPage,
                limit: 9,
            }
            if (filtros.medicoMatricula) params.medicoMatricula = filtros.medicoMatricula
            if (filtros.especialidad) params.especialidad = filtros.especialidad
            if (filtros.practica) params.practica = filtros.practica
            if (filtros.sede) params.sede = filtros.sede
            if (filtros.fechaDesde) params.fechaDesde = filtros.fechaDesde
            if (filtros.fechaHasta) params.fechaHasta = filtros.fechaHasta

            const { data } = await api.get('/turnos/disponibles', { params })
            setResultado(data)
            setPage(newPage)
        } catch (err) {
            setError(err.response?.data?.error || 'Error al buscar turnos.')
        } finally {
            setLoading(false)
        }
    }

    const handleLimpiar = () => {
        setFiltros(FILTROS_INICIALES)
        setResultado(null)
        setError('')
        setPage(1)
    }

    const handleOrdenar = (campo) => {
        const newOrder = sortBy === campo && order === 'asc' ? 'desc' : 'asc'
        setSortBy(campo)
        setOrder(newOrder)
        if (resultado) buscar(1)
    }

    const handleReservaExitosa = () => {
        setTurnoSeleccionado(null)
        setSuccessMsg('Turno reservado correctamente.')
        buscar(page)
    }

    return (
        <div className="flex flex-col gap-6">
            <FiltrosTurnos
                filtros={filtros}
                onChange={setFiltros}
                onBuscar={() => buscar(1)}
                onLimpiar={handleLimpiar}
                loading={loading}
            />

            {successMsg && (
                <div className="text-sm text-success-700 bg-success-50 p-3 rounded-medium border border-success-200" role="status">
                    {successMsg}
                </div>
            )}

            {error && (
                <div className="flex items-center gap-2 text-sm text-danger-700 bg-danger-50 p-3 rounded-medium border border-danger-200" role="alert">
                    <AlertCircle size={16} className="shrink-0" />
                    {error}
                </div>
            )}

            {loading && (
                <div className="flex justify-center py-12">
                    <Spinner size="lg" />
                </div>
            )}

            {!loading && resultado && (
                <div className="flex flex-col gap-4">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-content1 p-3 rounded-2xl border border-divider">
                        <p className="text-sm text-default-500 font-medium ml-1">
                            {resultado.meta?.totalItems ?? 0} turnos disponibles
                        </p>
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs text-default-500 mr-1">Ordenar por:</span>
                            <Button
                                size="sm"
                                variant={sortBy === 'fecha' ? "solid" : "bordered"}
                                color={sortBy === 'fecha' ? "primary" : "default"}
                                onPress={() => handleOrdenar('fecha')}
                                startContent={<ArrowUpDown size={14} />}
                                aria-label={`Ordenar por fecha ${sortBy === 'fecha' ? (order === 'asc' ? 'ascendente' : 'descendente') : ''}`}
                                aria-pressed={sortBy === 'fecha'}
                            >
                                Fecha {sortBy === 'fecha' ? (order === 'asc' ? '↑' : '↓') : ''}
                            </Button>
                            <Button
                                size="sm"
                                variant={sortBy === 'costo' ? "solid" : "bordered"}
                                color={sortBy === 'costo' ? "primary" : "default"}
                                onPress={() => handleOrdenar('costo')}
                                startContent={<ArrowUpDown size={14} />}
                                aria-label={`Ordenar por costo ${sortBy === 'costo' ? (order === 'asc' ? 'ascendente' : 'descendente') : ''}`}
                                aria-pressed={sortBy === 'costo'}
                            >
                                Costo {sortBy === 'costo' ? (order === 'asc' ? '↑' : '↓') : ''}
                            </Button>
                        </div>
                    </div>

                    {resultado.data?.length === 0 ? (
                        <div className="text-center py-12 text-default-500 text-sm bg-content1 rounded-2xl border border-divider">
                            No se encontraron turnos disponibles con los filtros aplicados.
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {resultado.data.map((turno, i) => (
                                <TurnoCard key={i} turno={turno} onReservar={setTurnoSeleccionado} />
                            ))}
                        </div>
                    )}

                    <Paginacion
                        meta={resultado.meta}
                        onChangePage={(p) => buscar(p)}
                    />
                </div>
            )}

            {!loading && !resultado && (
                <div className="text-center py-16 text-default-500 text-sm bg-content1 rounded-2xl border border-divider">
                    Aplica los filtros y presioná <span className="font-medium text-foreground">Buscar</span> para ver la cartilla de turnos.
                </div>
            )}

            {turnoSeleccionado && (
                <ModalConfirmarTurno
                    turno={turnoSeleccionado}
                    onClose={() => setTurnoSeleccionado(null)}
                    onSuccess={handleReservaExitosa}
                />
            )}
        </div>
    )
}