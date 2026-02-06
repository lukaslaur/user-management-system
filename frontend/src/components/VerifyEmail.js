import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Alert, Card, Button } from 'react-bootstrap';
import api from '../utils/api';

function VerifyEmail() {
    const { token } = useParams();
    const navigate = useNavigate();
    const [message, setMessage] = useState('');
    const [isVerified, setIsVerified] = useState(false);

    useEffect(() => {
        verifyEmail();
    }, [token]);

    const verifyEmail = async () => {
        try {
            const response = await api.get(`/auth/verify-email/${token}`);
            setMessage(response.data.message);
            setIsVerified(true);
        } catch (err) {
            setMessage(err.response?.data?.message || 'Verification failed');
            setIsVerified(false);
        }
    };

    return (
        <div className="form-container">
            <Card>
                <Card.Body className="text-center">
                    <h2 className="mb-4">Email Verification</h2>
                    
                    <Alert variant={isVerified ? 'success' : 'danger'}>
                        {message}
                    </Alert>
                    
                    <Button 
                        variant="primary" 
                        onClick={() => navigate('/login')}
                    >
                        Go to Login
                    </Button>
                </Card.Body>
            </Card>
        </div>
    );
}

export default VerifyEmail;