import { useState } from 'react';

export default function RegisterUser({ onUserCreated, onClose }) {
    const [name, setName] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();
        const trimmedName = name.trim();

        if (!trimmedName) {
            setError(true);
            setMessage('El nombre es obligatorio.');
            return;
        }

        setSubmitting(true);
        setMessage('');

        try {
            const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/user`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: trimmedName }),
            });
            const result = await response.json();

            if (!response.ok) {
                if (response.status === 409) {
                    throw new Error('Ese nombre ya está registrado.');
                }
                throw new Error(result.message || 'No se pudo registrar el usuario.');
            }

            setName('');
            setError(false);
            setMessage('¡Usuario registrado correctamente!');

            onUserCreated?.(result.user);
            onClose?.();
        } catch (requestError) {
            setError(true);
            setMessage(requestError.message || 'No se pudo conectar con el servidor.');
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <section
            aria-labelledby="register-user-title"
            style={{
                position: 'fixed',
                right: '50%',
                top: '50%',
                transform: 'translateX(50%) translateY(-50%)',
                zIndex: 1000,
                width: 'min(360px, calc(100vw - 32px))',
                boxSizing: 'border-box',
                padding: '24px',
                borderRadius: '16px',
                backgroundColor: 'rgba(255, 255, 255, 0.78)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                border: '1px solid rgba(255, 255, 255, 0.6)',
                color: '#1f2937',
                boxShadow: '0 12px 40px rgba(15, 23, 42, 0.2)',
                fontFamily: 'system-ui, sans-serif',
            }}
        >
            <button
                type="button"
                aria-label="Cerrar formulario"
                onClick={onClose}
                style={{
                    position: 'absolute',
                    top: '12px',
                    right: '12px',
                    width: '32px',
                    height: '32px',
                    padding: 0,
                    border: 0,
                    borderRadius: '50%',
                    backgroundColor: 'transparent',
                    color: '#64748b',
                    fontSize: '1.25rem',
                    lineHeight: 1,
                    cursor: 'pointer',
                }}
            >
                ×
            </button>
            <h2 id="register-user-title" style={{ margin: '0 28px 6px 0', fontSize: '1.35rem' }}>
                Crear usuario
            </h2>
            <p style={{ margin: '0 0 18px', color: '#64748b', fontSize: '0.95rem' }}>
                Regístrate con tu nombre.
            </p>

            <form onSubmit={handleSubmit}>
                <label
                    htmlFor="register-user-name"
                    style={{ display: 'block', marginBottom: '6px', fontWeight: 600 }}
                >
                    Nombre
                </label>
                <input
                    id="register-user-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    maxLength={100}
                    required
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Tu nombre"
                    style={{
                        width: '100%',
                        boxSizing: 'border-box',
                        padding: '11px 12px',
                        border: '1px solid #cbd5e1',
                        borderRadius: '8px',
                        font: 'inherit',
                    }}
                />
                <button
                    type="submit"
                    disabled={submitting}
                    style={{
                        width: '100%',
                        marginTop: '14px',
                        padding: '11px 16px',
                        border: 0,
                        borderRadius: '8px',
                        backgroundColor: submitting ? '#94a3b8' : '#2563eb',
                        color: '#ffffff',
                        font: 'inherit',
                        fontWeight: 600,
                        cursor: submitting ? 'wait' : 'pointer',
                    }}
                >
                    {submitting ? 'Registrando…' : 'Registrarme'}
                </button>
            </form>

            {message && (
                <p
                    role="status"
                    style={{
                        margin: '14px 0 0',
                        color: error ? '#b91c1c' : '#15803d',
                        fontSize: '0.9rem',
                    }}
                >
                    {message}
                </p>
            )}
        </section>
    );
}
