import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Navbar, Nav, Button, Alert } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSignOutAlt, faUser } from '@fortawesome/free-solid-svg-icons';
import UserTable from './UserTable';

function Dashboard() {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    return (
        <>
            <Navbar bg="dark" variant="dark" expand="lg">
                <Container>
                    <Navbar.Brand href="/dashboard">
                        User Management System
                    </Navbar.Brand>
                    
                    <Nav className="ms-auto align-items-center">
                        <Navbar.Text className="me-3">
                            <FontAwesomeIcon icon={faUser} className="me-2" />
                            {user.name} ({user.email})
                        </Navbar.Text>
                        <Button 
                            variant="outline-light" 
                            onClick={handleLogout}
                        >
                            <FontAwesomeIcon icon={faSignOutAlt} className="me-2" />
                            Logout
                        </Button>
                    </Nav>
                </Container>
            </Navbar>

            <Container className="mt-4">
                <h2>User Management</h2>
                <p className="text-muted mb-4">
                    Manage all registered users. Select users using checkboxes and use toolbar actions.
                </p>
                
                {/* Important: User table with toolbar above it */}
                <UserTable />
            </Container>
        </>
    );
}

export default Dashboard;