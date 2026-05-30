'use client'

import { Search, RotateCcw } from 'lucide-react'
import { useMaestros } from './useMaestros'
import { Select, Label, ListBox, TextField, Input, Button } from "@heroui/react"

export default function FiltrosTurnos({ filtros, onChange, onBuscar, onLimpiar, loading }) {
    const { especialidades, practicas, sedes, medicos, loading: loadingMaestros } = useMaestros()

    const handleChange = (name, value) => {
        onChange({ ...filtros, [name]: value })
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        onBuscar()
    }

    return (
        <form onSubmit={handleSubmit} className="bg-content1 border border-divider rounded-large p-5">
            <h2 className="text-sm font-semibold text-foreground mb-4">Buscar turnos disponibles</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

                {/* Select de Profesionales */}
                <Select
                    placeholder="Todos los profesionales"
                    isDisabled={loadingMaestros}
                    value={filtros.medicoMatricula || null}
                    onChange={(val) => handleChange("medicoMatricula", val)}
                >
                    <Label>Profesional</Label>
                    <Select.Trigger>
                        <Select.Value />
                        <Select.Indicator />
                    </Select.Trigger>
                    <Select.Popover>
                        <ListBox>
                            {medicos.map((m) => (
                                <ListBox.Item key={m.matricula} id={m.matricula} textValue={m.nombre}>
                                    {m.nombre}
                                </ListBox.Item>
                            ))}
                        </ListBox>
                    </Select.Popover>
                </Select>

                {/* Select de Especialidades */}
                <Select
                    placeholder="Todas las especialidades"
                    isDisabled={loadingMaestros}
                    value={filtros.especialidad || null}
                    onChange={(val) => handleChange("especialidad", val)}
                >
                    <Label>Especialidad</Label>
                    <Select.Trigger>
                        <Select.Value />
                        <Select.Indicator />
                    </Select.Trigger>
                    <Select.Popover>
                        <ListBox>
                            {especialidades.map((e) => (
                                <ListBox.Item key={e.nombre} id={e.nombre} textValue={e.nombre}>
                                    {e.nombre}
                                </ListBox.Item>
                            ))}
                        </ListBox>
                    </Select.Popover>
                </Select>

                {/* Select de Prácticas */}
                <Select
                    placeholder="Todas las prácticas"
                    isDisabled={loadingMaestros}
                    value={filtros.practica || null}
                    onChange={(val) => handleChange("practica", val)}
                >
                    <Label>Práctica</Label>
                    <Select.Trigger>
                        <Select.Value />
                        <Select.Indicator />
                    </Select.Trigger>
                    <Select.Popover>
                        <ListBox>
                            {practicas.map((p) => (
                                <ListBox.Item key={p.nombre} id={p.nombre} textValue={p.nombre}>
                                    {p.nombre}
                                </ListBox.Item>
                            ))}
                        </ListBox>
                    </Select.Popover>
                </Select>

                {/* Select de Sedes */}
                <Select
                    placeholder="Todas las sedes"
                    isDisabled={loadingMaestros}
                    value={filtros.sede || null}
                    onChange={(val) => handleChange("sede", val)}
                >
                    <Label>Sede</Label>
                    <Select.Trigger>
                        <Select.Value />
                        <Select.Indicator />
                    </Select.Trigger>
                    <Select.Popover>
                        <ListBox>
                            {sedes.map((s) => (
                                <ListBox.Item key={s.nombre} id={s.nombre} textValue={s.nombre}>
                                    {s.nombre}
                                </ListBox.Item>
                            ))}
                        </ListBox>
                    </Select.Popover>
                </Select>

                {/* Inputs de Fechas envueltos en TextField */}
                <TextField>
                    <Label>Desde</Label>
                    <Input
                        type="date"
                        name="fechaDesde"
                        value={filtros.fechaDesde}
                        onChange={(e) => handleChange("fechaDesde", e.target.value)}
                    />
                </TextField>

                <TextField>
                    <Label>Hasta</Label>
                    <Input
                        type="date"
                        name="fechaHasta"
                        value={filtros.fechaHasta}
                        onChange={(e) => handleChange("fechaHasta", e.target.value)}
                    />
                </TextField>
            </div>

            <div className="flex items-center gap-3 mt-5">
                <Button
                    type="submit"
                    color="primary"
                    isDisabled={loading}
                    className="flex items-center gap-2"
                >
                    {!loading && <Search size={16} />}
                    {loading ? "Buscando..." : "Buscar"}
                </Button>
                <Button
                    type="button"
                    variant="flat"
                    onPress={onLimpiar}
                    className="flex items-center gap-2"
                >
                    <RotateCcw size={16} />
                    Limpiar
                </Button>
            </div>
        </form>
    )
}