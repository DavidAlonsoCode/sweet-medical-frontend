'use client'

import { Search, RotateCcw } from 'lucide-react'
import { useMaestros } from './useMaestros'
import { Select, Label, ListBox, TextField, Input, Button } from "@heroui/react"

export default function FiltrosTurnos({ filtros, onChange, onBuscar, onLimpiar, loading }) {
    const { especialidades, practicas, sedes, medicos, loading: loadingMaestros } = useMaestros()

    // 1. Buscamos el médico seleccionado actualmente
    const selectedMedico = medicos.find((m) => m.matricula === filtros.medicoMatricula)

    // Función auxiliar: Chequea si un string existe en los arrays del médico
    // (Soporta si el backend devuelve un array de strings o de objetos)
    const isIncluded = (medicoArray, nombreBuscado) => {
        if (!medicoArray) return false;
        return medicoArray.some(item => item === nombreBuscado || item.nombre === nombreBuscado);
    }

    // 2. ESTADOS DERIVADOS: Filtramos las listas en base a lo seleccionado
    const filteredEspecialidades = selectedMedico
        ? especialidades.filter(e => isIncluded(selectedMedico.especialidades, e.nombre))
        : especialidades

    const filteredPracticas = selectedMedico
        ? practicas.filter(p => isIncluded(selectedMedico.practicas, p.nombre))
        : practicas

    const filteredSedes = selectedMedico
        ? sedes.filter(s => isIncluded(selectedMedico.sedes, s.nombre))
        : sedes

    // Filtramos médicos si el usuario eligió primero una sede, especialidad o práctica
    const filteredMedicos = medicos.filter(m => {
        let match = true;
        if (filtros.especialidad) match = match && isIncluded(m.especialidades, filtros.especialidad);
        if (filtros.practica) match = match && isIncluded(m.practicas, filtros.practica);
        if (filtros.sede) match = match && isIncluded(m.sedes, filtros.sede);
        return match;
    })

    const handleChange = (name, value) => {
        let newFiltros = { ...filtros, [name]: value }

        // 3. AUTO-LIMPIEZA: Si elijo un médico, verifico que los filtros previos sigan siendo válidos para él
        if (name === 'medicoMatricula' && value) {
            const medico = medicos.find((m) => m.matricula === value)
            if (medico) {
                if (newFiltros.especialidad && !isIncluded(medico.especialidades, newFiltros.especialidad)) {
                    newFiltros.especialidad = ''
                }
                if (newFiltros.practica && !isIncluded(medico.practicas, newFiltros.practica)) {
                    newFiltros.practica = ''
                }
                if (newFiltros.sede && !isIncluded(medico.sedes, newFiltros.sede)) {
                    newFiltros.sede = ''
                }
            }
        }

        onChange(newFiltros)
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        onBuscar()
    }

    return (
        <form onSubmit={handleSubmit} className="bg-content1 border border-divider rounded-large p-5">
            <h2 className="text-sm font-semibold text-foreground mb-4">Buscar turnos disponibles</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

                {/* Select de Profesionales filtrado */}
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
                            {filteredMedicos.map((m) => (
                                <ListBox.Item key={m.matricula} id={m.matricula} textValue={m.nombre}>
                                    {m.nombre}
                                </ListBox.Item>
                            ))}
                        </ListBox>
                    </Select.Popover>
                </Select>

                {/* Select de Especialidades filtrado */}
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
                            {filteredEspecialidades.map((e) => (
                                <ListBox.Item key={e.nombre} id={e.nombre} textValue={e.nombre}>
                                    {e.nombre}
                                </ListBox.Item>
                            ))}
                        </ListBox>
                    </Select.Popover>
                </Select>

                {/* Select de Prácticas filtrado */}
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
                            {filteredPracticas.map((p) => (
                                <ListBox.Item key={p.nombre} id={p.nombre} textValue={p.nombre}>
                                    {p.nombre}
                                </ListBox.Item>
                            ))}
                        </ListBox>
                    </Select.Popover>
                </Select>

                {/* Select de Sedes filtrado */}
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
                            {filteredSedes.map((s) => (
                                <ListBox.Item key={s.nombre} id={s.nombre} textValue={s.nombre}>
                                    {s.nombre}
                                </ListBox.Item>
                            ))}
                        </ListBox>
                    </Select.Popover>
                </Select>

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