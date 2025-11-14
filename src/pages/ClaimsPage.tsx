
import React from 'react';
import type { Page } from '../types';
import { ArrowLeftIcon } from '../components/Icons';

const ClaimsPage: React.FC<{ onNavigate: (page: Page) => void }> = ({ onNavigate }) => {
    return (
        <div className="container mx-auto max-w-2xl">
            <button onClick={() => onNavigate('dashboard')} className="flex items-center text-sm text-brand-blue hover:underline mb-4">
                <ArrowLeftIcon className="w-4 h-4 mr-1" />
                Volver al Inicio
            </button>
            <div className="bg-white rounded-lg shadow-xl p-8 text-center">
                <h2 className="text-2xl font-bold text-brand-blue-dark">Mis Trámites</h2>
                <p className="mt-4 text-gray-600">Esta sección estará disponible próximamente para que puedas dar seguimiento a tus trámites.</p>
            </div>
        </div>
    );
};

export default ClaimsPage;