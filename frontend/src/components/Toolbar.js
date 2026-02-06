import React from 'react';
import { Button, ButtonGroup } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
    faBan, 
    faCheckCircle, 
    faTrash, 
    faUserSlash 
} from '@fortawesome/free-solid-svg-icons';
import api from '../utils/api';

function Toolbar({ selectedUsers, onActionComplete, disabled }) {
    const handleBlock = async () => {
        if (!selectedUsers.length) return;
        
        try {
            const response = await api.post('/users/block', {
                userIds: selectedUsers
            });
            onActionComplete(response.data.message);
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to block users');
        }
    };

    const handleUnblock = async () => {
        if (!selectedUsers.length) return;
        
        try {
            const response = await api.post('/users/unblock', {
                userIds: selectedUsers
            });
            onActionComplete(response.data.message);
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to unblock users');
        }
    };

    const handleDelete = async () => {
        if (!selectedUsers.length) return;
        
        if (!window.confirm(`Are you sure you want to delete ${selectedUsers.length} user(s)?`)) {
            return;
        }
        
        try {
            const response = await api.post('/users/delete', {
                userIds: selectedUsers
            });
            onActionComplete(response.data.message);
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to delete users');
        }
    };

    const handleDeleteUnverified = async () => {
        if (!window.confirm('Are you sure you want to delete all unverified users?')) {
            return;
        }
        
        try {
            const response = await api.post('/users/delete-unverified');
            onActionComplete(response.data.message);
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to delete unverified users');
        }
    };

    return (
        <div className="toolbar d-flex justify-content-between align-items-center">
            <div className="selected-count">
                {selectedUsers.length > 0 ? (
                    <span>{selectedUsers.length} user(s) selected</span>
                ) : (
                    <span>No users selected</span>
                )}
            </div>
            
            <ButtonGroup>
                {/* Block button with text */}
                <Button 
                    variant="warning" 
                    onClick={handleBlock}
                    disabled={disabled}
                    className="custom-tooltip"
                    title="Block selected users"
                >
                    <FontAwesomeIcon icon={faBan} className="me-2" />
                    Block
                </Button>
                
                {/* Unblock button with icon only */}
                <Button 
                    variant="success" 
                    onClick={handleUnblock}
                    disabled={disabled}
                    className="custom-tooltip"
                    title="Unblock selected users"
                >
                    <FontAwesomeIcon icon={faCheckCircle} />
                    <span className="visually-hidden">Unblock</span>
                </Button>
                
                {/* Delete button with icon only */}
                <Button 
                    variant="danger" 
                    onClick={handleDelete}
                    disabled={disabled}
                    className="custom-tooltip"
                    title="Delete selected users"
                >
                    <FontAwesomeIcon icon={faTrash} />
                    <span className="visually-hidden">Delete</span>
                </Button>
                
                {/* Delete unverified button with icon only */}
                <Button 
                    variant="outline-danger" 
                    onClick={handleDeleteUnverified}
                    className="custom-tooltip"
                    title="Delete all unverified users"
                >
                    <FontAwesomeIcon icon={faUserSlash} />
                    <span className="visually-hidden">Delete Unverified</span>
                </Button>
            </ButtonGroup>
        </div>
    );
}

export default Toolbar;