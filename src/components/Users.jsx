import { useEffect, useState } from 'react';
import RegisterUser from './RegisterUser.jsx';
import { deleteUser } from '../http.js';

function Users({ onUserChange, onCreateUser }) {
    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState('');
    const [showRegisterUser, setShowRegisterUser] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState('');

    const fetchUsers = async (signal) => {
        const response = await fetch(
            `${import.meta.env.VITE_API_BASE_URL}/users`,
            { signal }
        );

        if (!response.ok) throw new Error('No se pudieron cargar los usuarios');

        const data = await response.json();
        setUsers(Array.isArray(data) ? data : data.users ?? []);
    };

    useEffect(() => {
        const controller = new AbortController();

        fetchUsers(controller.signal).catch((error) => {
            if (error.name !== 'AbortError') console.error(error);
        });

        return () => controller.abort();
    }, []);

    const handleChange = (event) => {
        const userId = event.target.value;
        setSelectedUser(userId);

        const user = users.find((item) => String(item.id) === userId);

        onUserChange?.(user);
    };

    const handleDeleteUser = async () => {
        if (!selectedUser || isDeleting) return;

        setIsDeleting(true);
        setDeleteError('');

        try {
            await deleteUser(selectedUser);

            setUsers((currentUsers) =>
                currentUsers.filter((user) => String(user.id) !== selectedUser)
            );

            setSelectedUser('');
            onUserChange?.(undefined);
        } catch (error) {
            setDeleteError(error.message || 'No se pudo eliminar el usuario');
        } finally {
            setIsDeleting(false);
        }
    };

    const selectedUserName = users.find(
        (user) => String(user.id) === selectedUser
    )?.name;

    return (
        <div
            style={{
                position: 'fixed',
                top: '1rem',
                right: '1rem',
                zIndex: 1000,
                display: 'flex',
                flexDirection: 'column',
                gap: '0.65rem',
                minWidth: '18rem',
                padding: '1rem',
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                background: '#fff',
                boxShadow: '0 8px 24px rgba(15, 23, 42, 0.12)',
                color: '#1e293b',
            }}
        >
            {showRegisterUser && (
                <RegisterUser
                    onUserCreated={(newUser) => {
                        setUsers((currentUsers) => [...currentUsers, newUser]);
                        setSelectedUser(String(newUser.id));
                        onUserChange?.(newUser);
                    }}
                    onClose={() => setShowRegisterUser(false)}
                />
            )}
            <label htmlFor="existing-user-select" style={{ fontWeight: 600 }}>
                User:
            </label>
            <select
                id="existing-user-select"
                value={selectedUser}
                onChange={handleChange}
                aria-label="Seleccionar usuario existente"
                style={{
                    width: '100%',
                    padding: '0.6rem 0.75rem',
                    border: '1px solid #cbd5e1',
                    borderRadius: '8px',
                    background: '#fff',
                    color: '#1e293b',
                }}
            >
                <option value="">Select a user</option>
                {users.map((user) => (
                    <option key={user.id} value={String(user.id)}>
                        {user.name}
                    </option>
                ))}
            </select>
            {selectedUserName && (
                <div
                    style={{
                        position: 'fixed',
                        top: '1rem',
                        left: '1rem',
                        zIndex: 1001,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.75rem',
                        maxWidth: '18rem',
                        padding: '0.45rem 0.6rem',
                        borderRadius: '8px',
                        border: '1px solid #e2e8f0',
                        background: '#fff',
                        boxShadow: '0 8px 24px rgba(15, 23, 42, 0.12)',
                    }}
                >
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {selectedUserName}
                    </span>
                    <button
                        type="button"
                        onClick={handleDeleteUser}
                        disabled={isDeleting}
                        aria-label={`Delete user ${selectedUserName}`}
                        title="Delete user"
                        style={{
                            flexShrink: 0,
                            width: '1.8rem',
                            height: '1.8rem',
                            border: 0,
                            borderRadius: '50%',
                            background: '#fee2e2',
                            color: '#b91c1c',
                            fontSize: '1.2rem',
                            lineHeight: 1,
                            cursor: isDeleting ? 'wait' : 'pointer',
                        }}
                    >
                        ×
                    </button>
                </div>
            )}
            {deleteError && (
                <span role="alert" style={{ color: '#b91c1c', fontSize: '0.85rem' }}>
                    {deleteError}
                </span>
            )}
            <button
                type="button"
                onClick={() => setShowRegisterUser(true)}
                style={{
                    padding: '0.6rem 0.75rem',
                    border: 0,
                    borderRadius: '8px',
                    background: '#2563eb',
                    color: '#fff',
                    fontWeight: 600,
                    cursor: 'pointer',
                }}
            >
                Create user
            </button>
        </div>
    );
}

export default Users;
