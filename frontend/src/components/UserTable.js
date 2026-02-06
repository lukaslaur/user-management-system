import React, { useState, useEffect } from 'react';
import { Table, Form, Spinner, Alert } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUser, faEnvelope, faCalendar, faCircle } from '@fortawesome/free-solid-svg-icons';
import Toolbar from './Toolbar';
import api from '../utils/api';
import { getUniqIdValue } from '../utils/api';

function UserTable() {
    const [users, setUsers] = useState([]);
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectAll, setSelectAll] = useState(false);

    // Note: Fetch users on component mount
    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await api.get('/users');
            setUsers(response.data);
            setError('');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch users');
            // Important: Auth errors are handled by axios interceptor
        } finally {
            setLoading(false);
        }
    };

    // Handle individual checkbox selection
    const handleSelectUser = (userId) => {
        setSelectedUsers(prev => {
            if (prev.includes(userId)) {
                return prev.filter(id => id !== userId);
            } else {
                return [...prev, userId];
            }
        });
    };

    // Handle select all/deselect all
    const handleSelectAll = (e) => {
        if (e.target.checked) {
            const allUserIds = users.map(user => user.id);
            setSelectedUsers(allUserIds);
            setSelectAll(true);
        } else {
            setSelectedUsers([]);
            setSelectAll(false);
        }
    };

    // Format date for display
    const formatDate = (dateString) => {
        if (!dateString) return 'Never';
        const date = new Date(dateString);
        return date.toLocaleString();
    };

    // Get status badge class
    const getStatusClass = (status) => {
        switch (status) {
            case 'active': return 'status-active';
            case 'blocked': return 'status-blocked';
            case 'unverified': return 'status-unverified';
            default: return '';
        }
    };

    // Get status display text
    const getStatusText = (status) => {
        switch (status) {
            case 'active': return 'Active';
            case 'blocked': return 'Blocked';
            case 'unverified': return 'Unverified';
            default: return status;
        }
    };

    // Callback for toolbar actions
    const handleActionComplete = (message) => {
        // Refresh user list
        fetchUsers();
        // Clear selection after action
        setSelectedUsers([]);
        setSelectAll(false);
        
        // Show success message (could be enhanced with toast notification)
        alert(message);
    };

    if (loading) {
        return (
            <div className="text-center py-5">
                <Spinner animation="border" />
                <p className="mt-2">Loading users...</p>
            </div>
        );
    }

    return (
        <div className="table-container">
            {error && <Alert variant="danger">{error}</Alert>}
            
            {/* Important: Toolbar component */}
            <Toolbar 
                selectedUsers={selectedUsers}
                onActionComplete={handleActionComplete}
                disabled={selectedUsers.length === 0}
            />
            
            <Table responsive bordered hover>
                <thead>
                    <tr>
                        <th style={{ width: '50px' }}>
                            {/* Note: Checkbox without label in header */}
                            <Form.Check
                                type="checkbox"
                                checked={selectAll}
                                onChange={handleSelectAll}
                                title="Select/Deselect All"
                            />
                        </th>
                        <th>
                            <FontAwesomeIcon icon={faUser} className="me-2" />
                            Name
                        </th>
                        <th>
                            <FontAwesomeIcon icon={faEnvelope} className="me-2" />
                            Email
                        </th>
                        <th>
                            <FontAwesomeIcon icon={faCalendar} className="me-2" />
                            Last Login
                        </th>
                        <th>
                            <FontAwesomeIcon icon={faCircle} className="me-2" />
                            Status
                        </th>
                        <th>Registration Time</th>
                    </tr>
                </thead>
                <tbody>
                    {users.length === 0 ? (
                        <tr>
                            <td colSpan="6" className="text-center py-4">
                                No users found
                            </td>
                        </tr>
                    ) : (
                        users.map(user => (
                            <tr key={getUniqIdValue()}>
                                <td>
                                    {/* Nota bene: Checkbox without label in each row */}
                                    <Form.Check
                                        type="checkbox"
                                        checked={selectedUsers.includes(user.id)}
                                        onChange={() => handleSelectUser(user.id)}
                                        title={`Select ${user.name}`}
                                    />
                                </td>
                                <td>{user.name}</td>
                                <td>{user.email}</td>
                                <td>{formatDate(user.last_login_time)}</td>
                                <td className={getStatusClass(user.status)}>
                                    {getStatusText(user.status)}
                                </td>
                                <td>{formatDate(user.registration_time)}</td>
                            </tr>
                        ))
                    )}
                </tbody>
            </Table>
        </div>
    );
}

export default UserTable;