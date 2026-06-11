import { User, MapPin, Calendar, Clock, DollarSign } from 'lucide-react'
import { Card, Chip, Button } from "@heroui/react"

const coberturaBadge = {
    ALTA: 'success',
    MEDIA: 'warning',
    BAJA: 'danger',
    SIN_COBERTURA: 'default',
}

export default function TurnoCard({ turno, onReservar }) {
    const badgeColor = coberturaBadge[turno.nivelCobertura] || 'default'

    // Evitamos errores si el backend no manda el nivel de cobertura
    const coberturaTexto = turno.nivelCobertura
        ? turno.nivelCobertura.toLowerCase().replace('_', ' ')
        : '-'

    return (
        <Card className="hover:shadow-md transition-shadow">
            <div className="flex gap-3 justify-between items-start p-4 pb-2">
                <div className="flex gap-3 items-center">
                    <div className="flex justify-center items-center w-10 h-10 rounded-full bg-primary/10 shrink-0">
                        <User size={20} className="text-primary" />
                    </div>
                    <div className="flex flex-col">
                        <p className="text-sm font-semibold leading-none">{turno.medico}</p>
                        <p className="text-xs text-default-500 mt-1">{turno.especialidad}</p>
                    </div>
                </div>
                <Chip size="sm" color={badgeColor} variant="flat" className="capitalize shrink-0">
                    {coberturaTexto}
                </Chip>
            </div>

            <div className="py-2 px-4 flex-1">
                <div className="grid grid-cols-2 gap-3 text-xs text-default-500">
                    <div className="flex items-center gap-1.5"><Calendar size={14} /><span>{turno.fecha}</span></div>
                    <div className="flex items-center gap-1.5"><Clock size={14} /><span>{turno.hora} hs</span></div>
                    <div className="flex items-center gap-1.5"><MapPin size={14} /><span className="truncate">{turno.sede}</span></div>
                    <div className="flex items-center gap-1.5"><DollarSign size={14} />
                        <span>{turno.costoEstimado != null ? `$${Number(turno.costoEstimado).toLocaleString('es-AR')}` : '-'}</span>
                    </div>
                </div>
            </div>

            {onReservar && (
                <div className="p-4 pt-2">
                    <Button 
                        color="primary" 
                        fullWidth 
                        size="sm" 
                        onPress={() => onReservar(turno)}
                        aria-label={`Reservar turno con el Dr. ${turno.medico} el ${turno.fecha} a las ${turno.hora} hs`}
                    >
                        Reservar turno
                    </Button>
                </div>
            )}
        </Card>
    )
}