import React from 'react';
import type { Page, UserProfile, AdminSettings } from '../types';
import { ArrowLeftIcon, PhoneIcon } from '../components/Icons';

interface EmergencyCallPageProps {
  user: UserProfile;
  onNavigate: (page: Page) => void;
  settings: AdminSettings | null;
}

const EmergencyCallPage: React.FC<EmergencyCallPageProps> = ({ user, onNavigate, settings }) => {
    // FIX: Use the dynamic emergency number from settings, then from user profile, then fallback.
    const phoneNumber = settings?.emergencyCallNumber || user.emergencyPhoneNumber || '5552013181';

    const formatPhoneNumber = (num: string) => {
        const cleaned = ('' + num).replace(/\D/g, '');
        if (cleaned.length === 10) {
            return cleaned.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2 $3');
        }
        if (cleaned.length === 12 && cleaned.startsWith('52')) { // Mexico country code
             return `+${cleaned.substring(0,2)} (${cleaned.substring(2,4)}) ${cleaned.substring(4,8)} ${cleaned.substring(8)}`;
        }
        return num; // Return original if format is not recognized
    }
    
    const phoneNumberDisplay = formatPhoneNumber(phoneNumber);
    const phoneNumberDial = phoneNumber.replace(/\D/g, '');
    
    return (
        <div className="container mx-auto max-w-2xl">
            <button onClick={() => onNavigate('dashboard')} className="flex items-center text-sm text-brand-blue hover:underline mb-4">
                <ArrowLeftIcon className="w-4 h-4 mr-1" />
                Volver al Inicio
            </button>

            <div className="bg-white rounded-lg shadow-xl p-6 text-center">
                <h2 className="text-2xl font-bold text-brand-blue-dark mb-2">Reportar Siniestro a la Aseguradora</h2>
                <p className="text-gray-600 mb-6">Línea de emergencia para <strong>{user.companyName}</strong>. Ten a la mano tu número de póliza.</p>
                
                <div className="my-8">
                    <a href={`tel:${phoneNumberDial}`} className="inline-block bg-red-600 hover:bg-red-700 text-white font-bold py-4 px-8 rounded-lg transition-colors text-xl shadow-lg">
                        <div className="flex items-center justify-center space-x-3">
                            <PhoneIcon className="w-6 h-6" />
                            <span>Llamar Ahora: {phoneNumberDisplay}</span>
                        </div>
                    </a>
                </div>

                <div className="mt-8 bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded-r-lg text-left">
                    <p className="font-bold">En caso de emergencia médica grave:</p>
                    <p>Primero acude al hospital más cercano y luego contacta a la aseguradora para reportar el ingreso.</p>
                </div>
            </div>
        </div>
    );
};

export default EmergencyCallPage;