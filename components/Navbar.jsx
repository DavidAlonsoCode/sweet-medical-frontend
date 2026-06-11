'use client'

import { useRouter } from 'next/navigation'
import { LogOut, Stethoscope, Bell } from 'lucide-react'
import { useAuth } from '@/lib/AuthContext'
import { Button, Avatar } from '@heroui/react'

export default function Navbar({ notifCount = 0 }) {
    const { user, logout } = useAuth()
    const router = useRouter()

    const handleLogout = () => {
        logout()
        router.push('/login')
    }

    return (
        <header className="bg-background border-b border-divider shadow-sm sticky top-0 z-40">
            <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
                {/* Logo */}
                <div className="flex items-center gap-2">
                    <Stethoscope size={22} className="text-primary" />
                    <span className="font-semibold text-foreground text-base tracking-tight">
            Sweet Medical
          </span>
                </div>

                {/* Lado derecho (Info de usuario y acciones) */}
                <div className="flex items-center gap-4">
                    {user && (
                        <div
                            className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity"
                            onClick={() => router.push(user.rol === 'MEDICO' ? '/medico/perfil' : '/paciente/perfil')}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault()
                                    router.push(user.rol === 'MEDICO' ? '/medico/perfil' : '/paciente/perfil')
                                }
                            }}
                            title="Ver Perfil"
                            role="button"
                            tabIndex={0}
                            aria-label="Ver Perfil"
                        >
                            <span className="text-sm text-default-500 hidden sm:block">
                                {user.nombre} &middot; <span className="font-medium text-primary">{user.rol}</span>
                            </span>
                            <img
                                src={`https://api.dicebear.com/7.x/adventurer-neutral/svg?seed=${user.usuario}`}
                                alt={`Avatar de ${user.nombre}`}
                                className="w-8 h-8 rounded-full border border-primary object-cover bg-content2 shadow-sm shrink-0"
                            />
                        </div>
                    )}

                    {/* Notificaciones */}
                    {notifCount > 0 && (
                        <div className="relative flex items-center justify-center" role="status" aria-label={`Tienes ${notifCount} notificaciones no leídas`}>
                            <Bell size={18} className="text-default-500" />
                            <span className="absolute -top-1.5 -right-1.5 bg-danger text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center shadow-sm">
                {notifCount > 9 ? '9+' : notifCount}
              </span>
                        </div>
                    )}

                    {/* Botón de Logout nativo de Hero UI */}
                    <Button
                        size="sm"
                        variant="light"
                        color="danger"
                        onPress={handleLogout}
                        startContent={<LogOut size={16} />}
                        className="min-w-0 px-2 sm:px-3"
                        aria-label="Cerrar sesión"
                    >
                        <span className="hidden sm:inline">Salir</span>
                    </Button>
                </div>
            </div>
        </header>
    )
}
