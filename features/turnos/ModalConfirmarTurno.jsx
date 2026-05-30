import { Calendar, Clock, User, MapPin } from 'lucide-react'
import { useState } from 'react'
import api from '@/lib/api'
import { useAuth } from '@/lib/AuthContext'
import { Modal, Button } from "@heroui/react"

export default function ModalConfirmarTurno({ turno, onClose, onSuccess }) {
    const { user } = useAuth()
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    if (!turno) return null

    const fechaBackend = turno.fecha?.replace(/\//g, '-')

    const handleConfirmar = async () => {
        setLoading(true)
        setError('')
        try {
            await api.post('/turnos', {
                pacienteDni: user.identificador,
                medicoMatricula: turno.matricula,
                fecha: fechaBackend,
                hora: turno.hora,

                // Usamos los IDs reales que nos mandó el backend nuevo
                sede: turno.sedeId,
                // Solo mandamos especialidad O practica dependiendo de cuál trajo ID
                ...(turno.especialidadId ? { especialidad: turno.especialidadId } : {}),
                ...(turno.practicaId ? { practica: turno.practicaId } : {}),
            })
            onSuccess()
        } catch (err) {
            const msg = err.response?.data?.error || err.response?.data?.message || 'No se pudo reservar el turno.'
            setError(msg)
        } finally {
            setLoading(false)
        }
    }

    return (
        <Modal isOpen={true} onOpenChange={(isOpen) => !isOpen && onClose()} placement="center">
            <div className="p-6">
                <h2 className="text-lg font-bold text-foreground mb-5">Confirmar reserva</h2>

                <div className="flex flex-col gap-3 text-sm text-foreground mb-6">
                    <div className="flex items-center gap-2">
                        <User size={16} className="text-default-500" />
                        <span><span className="font-medium">{turno.medico}</span> &mdash; {turno.especialidad}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Calendar size={16} className="text-default-500" />
                        <span>{turno.fecha}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Clock size={16} className="text-default-500" />
                        <span>{turno.hora} hs</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <MapPin size={16} className="text-default-500" />
                        <span>{turno.sede}</span>
                    </div>
                </div>

                {error && (
                    <div className="p-3 mb-4 text-sm text-danger bg-danger-50 rounded-md">
                        {error}
                    </div>
                )}

                <div className="flex justify-end gap-2">
                    <Button color="danger" variant="light" onPress={onClose}>
                        Cancelar
                    </Button>
                    <Button color="primary" isLoading={loading} onPress={handleConfirmar}>
                        Confirmar
                    </Button>
                </div>
            </div>
        </Modal>
    )
}