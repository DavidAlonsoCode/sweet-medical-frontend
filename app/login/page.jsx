'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Stethoscope, Eye, EyeOff, AlertCircle } from 'lucide-react'
import { useAuth } from '@/lib/AuthContext'
import api from '@/lib/api'
import { Card, TextField, Label, Input, Button } from '@heroui/react'

export default function LoginPage() {
    const { login } = useAuth()
    const router = useRouter()

    const [form, setForm] = useState({ usuario: '', password: '' })
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleChange = (e) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
        if (error) setError('')
    }

    const validate = () => {
        if (!form.usuario.trim()) return 'El usuario es obligatorio.'
        if (!form.password.trim()) return 'La contraseña es obligatoria.'
        if (form.password.length < 3) return 'La contraseña es demasiado corta.'
        return null
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        const validationError = validate()
        if (validationError) { setError(validationError); return }

        setLoading(true)
        setError('')

        try {
            const { data } = await api.post('/auth/login', {
                usuario: form.usuario.trim(),
                password: form.password,
            })

            login(data.user, data.token)

            if (data.user.rol === 'MEDICO') {
                router.push('/medico')
            } else {
                router.push('/paciente')
            }
        } catch (err) {
            const msg = err.response?.data?.error || err.response?.data?.message || 'Credenciales inválidas.'
            setError(msg)
        } finally {
            setLoading(false)
        }
    }

    return (
        <main className="min-h-screen flex items-center justify-center px-4">
            <div className="w-full max-w-sm">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-4">
                        <Stethoscope size={24} className="text-primary" />
                    </div>
                    <h1 className="text-2xl font-bold text-foreground">Sweet Medical</h1>
                    <p className="text-sm text-default-500 mt-1">Gestión de turnos médicos</p>
                </div>

                <Card shadow="sm">
                    <div className="p-6">
                        <h2 className="text-base font-semibold text-foreground mb-5">Iniciar sesión</h2>

                        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
                            {/* Nuevo TextField de v3 */}
                            <TextField isInvalid={!!error}>
                                <Label>Usuario</Label>
                                <Input
                                    name="usuario"
                                    type="text"
                                    autoComplete="username"
                                    value={form.usuario}
                                    onChange={handleChange}
                                    placeholder="Ingrese su usuario"
                                />
                            </TextField>

                            {/* Nuevo TextField de v3 con botón de ver contraseña */}
                            <TextField isInvalid={!!error}>
                                <Label>Contraseña</Label>
                                <div className="relative w-full">
                                    <Input
                                        name="password"
                                        autoComplete="current-password"
                                        value={form.password}
                                        onChange={handleChange}
                                        placeholder="Ingrese su contraseña"
                                        type={showPassword ? 'text' : 'password'}
                                        className="pr-10"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((v) => !v)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-default-400 hover:text-default-600 focus:outline-none"
                                        aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                                    >
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </TextField>

                            {error && (
                                <div className="flex items-center gap-2 text-sm text-danger bg-danger-50 border border-danger-100 rounded-medium px-3 py-2" role="alert">
                                    <AlertCircle size={16} className="shrink-0" />
                                    <span>{error}</span>
                                </div>
                            )}

                            <Button
                                type="submit"
                                color="primary"
                                isDisabled={loading}
                                className="mt-1 font-medium w-full"
                            >
                                {loading ? 'Ingresando...' : 'Ingresar'}
                            </Button>
                        </form>
                    </div>
                </Card>

                <p className="text-center text-xs text-default-400 mt-6">
                    TP Desarrollo &mdash; Gestión de Turnos Médicos
                </p>
            </div>
        </main>
    )
}