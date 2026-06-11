'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Pagination, Button } from "@heroui/react"

export default function Paginacion({ meta, onChangePage }) {
    if (!meta || meta.totalPages <= 1) return null

    const { currentPage, totalPages, totalItems, itemsPerPage } = meta

    // Cálculo matemático para mostrar exactamente qué turnos se están viendo
    const desde = (currentPage - 1) * itemsPerPage + 1
    const hasta = Math.min(currentPage * itemsPerPage, totalItems)

    return (
        <nav aria-label="Paginación" className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6">
            <p className="text-xs text-default-500">
                Mostrando {desde}–{hasta} de {totalItems} turnos
            </p>

            <div className="flex items-center gap-2">
                {/* Botón personalizado: Anterior */}
                <Button
                    size="sm"
                    variant="flat"
                    isIconOnly
                    isDisabled={currentPage === 1}
                    onPress={() => onChangePage(currentPage - 1)}
                    aria-label="Página anterior"
                >
                    <ChevronLeft size={16} />
                </Button>

                {/* Paginación nativa purgada del warning */}
                <Pagination
                    color="primary"
                    size="sm"
                    total={totalPages}
                    page={currentPage}
                    onChange={onChangePage}
                />

                {/* Botón personalizado: Siguiente */}
                <Button
                    size="sm"
                    variant="flat"
                    isIconOnly
                    isDisabled={currentPage === totalPages}
                    onPress={() => onChangePage(currentPage + 1)}
                    aria-label="Página siguiente"
                >
                    <ChevronRight size={16} />
                </Button>
            </div>
        </nav>
    )
}