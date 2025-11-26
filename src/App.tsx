import React, { useState, useEffect } from 'react';
import type { Page, UserProfile, AdminSettings } from './types';
import { logout } from './services/supabaseAuth';

// Components
import BottomNavBar from './components/BottomNavBar';

// Pages
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import MedicalNetworkPage from './pages/MedicalNetworkPage';
import ClaimsPage from './pages/ClaimsPage';
import NewClaimPage from './pages/NewClaimPage';
import WhatToDoPage from './pages/WhatToDoPage';
import EmergencyCallPage from './pages/EmergencyCallPage';
import DocumentVaultPage from './pages/DocumentVaultPage';
import InsuranceQuotePage from './pages/InsuranceQuotePage';
import SupportPage from './pages/SupportPage';
import SupportContactPage from './pages/SupportContactPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import SuperAdminPage from './pages/SuperAdminPage';

// Default settings are now defined here as the dynamic fetching is removed.
const defaultSettings: AdminSettings = {
    whatsAppButtonTitle: 'Comunicarse con tu broker Link 910',
    whatsAppNumber: '528115420910',
    whatToDoButtonTitle: '¿Qué hacer en caso de Siniestro?',
    emergencyCallButtonTitle: 'Reportar Siniestro Aseguradora',
    emergencyCallNumber: '5552013181',
};

const App: React.FC = () => {
    const [user, setUser] = useState<UserProfile | null>(() => {
        try {
            const savedUser = sessionStorage.getItem('userProfile');
            if (savedUser) {
                const parsedUser = JSON.parse(savedUser);
                // Validate that the stored user object is well-formed before using it
                if (parsedUser && parsedUser.titular && parsedUser.titular.Nombre) {
                    return parsedUser;
                }
            }
        } catch (error) {
            console.error('Failed to parse user from sessionStorage, clearing storage.', error);
            sessionStorage.removeItem('userProfile');
        }
        return null;
    });

    const [page, setPage] = useState<Page>(() => {
        if (user) {
            return user.titular.role === 'admin' ? 'superAdmin' : 'dashboard';
        }
        return 'login';
    });

    const [activeTab, setActiveTab] = useState<'principal' | 'seguros910'>('principal');

    useEffect(() => {
        if (user) {
            sessionStorage.setItem('userProfile', JSON.stringify(user));
        } else {
            sessionStorage.removeItem('userProfile');
        }
    }, [user]);

    const handleLogin = (loggedInUser: UserProfile) => {
        setUser(loggedInUser);
        if (loggedInUser.titular.role === 'admin') {
            setPage('superAdmin');
        } else {
            setPage('dashboard');
        }
    };

    const handleLogout = async () => {
        try {
            await logout();
        } catch (error) {
            console.error('Error al cerrar sesión:', error);
        } finally {
            setUser(null);
            sessionStorage.removeItem('userProfile');
            setPage('login');
            window.location.reload();
        }
    };

    const handleNavigate = (newPage: Page) => {
        setPage(newPage);
        window.scrollTo(0, 0);
    };

    const handleTabClick = (tab: 'principal' | 'seguros910') => {
        setActiveTab(tab);
        if (tab === 'principal' && page === 'supportContact') {
            handleNavigate('dashboard');
        }
    }
    
    const renderPage = () => {
        if (!user) {
             return <LoginPage onLogin={handleLogin} />;
        }

        // Add a guard clause to prevent rendering if the user object is malformed.
        // This prevents the "white screen" crash if sessionStorage data is stale or invalid.
        if (!user.titular) {
            console.error("User object from state is invalid, forcing logout.");
            handleLogout();
            return <LoginPage onLogin={handleLogin} />;
        }

        switch (page) {
            case 'dashboard':
                return <DashboardPage user={user} onNavigate={handleNavigate} onLogout={handleLogout} settings={defaultSettings} />;
            case 'medicalNetwork':
                return <MedicalNetworkPage onNavigate={handleNavigate} />;
            case 'claims':
                return <ClaimsPage onNavigate={handleNavigate} />;
            case 'newClaim':
                return <NewClaimPage onNavigate={handleNavigate} user={user} />;
            case 'whatToDo':
                return <WhatToDoPage user={user} onNavigate={handleNavigate} />;
            case 'emergencyCall':
                return <EmergencyCallPage user={user} onNavigate={handleNavigate} settings={defaultSettings} />;
            case 'documentVault':
                return <DocumentVaultPage user={user} onNavigate={handleNavigate} />;
            case 'insuranceQuote':
                return <InsuranceQuotePage onNavigate={handleNavigate} />;
            case 'support':
                return <SupportPage onNavigate={handleNavigate} />;
            case 'supportContact':
                return <SupportContactPage onNavigate={handleNavigate} />;
            case 'adminDashboard':
                return (
                    <AdminDashboardPage
                        onLogout={handleLogout}
                        onNavigate={handleNavigate}
                    />
                );
            case 'superAdmin':
                return (
                    <SuperAdminPage
                        onNavigate={handleNavigate}
                        onLogout={handleLogout}
                    />
                );
            case 'login': // Fallback in case state is weird
                 return <LoginPage onLogin={handleLogin} />;
            default:
                return <DashboardPage user={user} onNavigate={handleNavigate} onLogout={handleLogout} settings={defaultSettings} />;
        }
    };
    
    const isSpecialPage = page === 'supportContact';
    const isAdminPage = page === 'adminDashboard' || page === 'superAdmin';

    return (
        <div className="bg-brand-gray min-h-screen font-sans">
            <main className={`py-6 px-4 ${user && !isSpecialPage && !isAdminPage ? 'pb-24' : ''}`}>
                {renderPage()}
            </main>
            {user && !isAdminPage && <BottomNavBar activeTab={activeTab} onTabClick={handleTabClick} onNavigate={handleNavigate}/>}
        </div>
    );
};

export default App;

