
import React, { useState, useEffect } from 'react';
import type { SupportContact, Page } from '../types';
import { getSupportContacts } from '../services/supabaseDatabase';
import { PhoneIcon, WhatsAppIcon, ArrowLeftIcon } from '../components/Icons';

interface SupportContactPageProps {
  onNavigate: (page: Page) => void;
}

const SupportContactPage: React.FC<SupportContactPageProps> = ({ onNavigate }) => {
    const [contacts, setContacts] = useState<SupportContact[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchContacts = async () => {
            try {
                const data = await getSupportContacts();
                setContacts(data);
            } catch (error) {
                console.error("Error fetching support contacts:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchContacts();
    }, []);

    const whatsappUrl = (phone: string, name: string) => `https://wa.me/${phone}?text=${encodeURIComponent(`Hola ${name}, te contacto desde el portal de Salud Colectiva.`)}`;

    return (
        <div className="container mx-auto max-w-2xl">
             <button onClick={() => onNavigate('dashboard')} className="flex items-center text-sm text-brand-blue hover:underline mb-4">
                <ArrowLeftIcon className="w-4 h-4 mr-1" />
                Volver al Inicio
            </button>
             <div className="bg-white rounded-lg shadow-xl p-6">
                <h2 className="text-2xl font-bold text-brand-blue-dark mb-1 text-center">Contacto 910 Seguros</h2>
                <p className="text-gray-600 mb-6 text-center">Estamos para servirte. Contacta a nuestro equipo.</p>
                
                {loading ? (
                    <p className="text-center text-gray-500 py-8">Cargando contactos...</p>
                ) : (
                    <div className="space-y-4">
                        {contacts.map(contact => (
                            <div key={contact.id} className="border border-gray-200 rounded-lg p-4 flex items-center space-x-4">
                                <img src={contact.imageUrl} alt={contact.name} className="w-16 h-16 rounded-full object-cover" />
                                <div className="flex-grow">
                                    <h3 className="font-bold text-brand-blue-dark">{contact.name}</h3>
                                    <p className="text-sm text-gray-600">{contact.role}</p>
                                </div>
                                <div className="flex flex-col space-y-2 sm:flex-row sm:space-y-0 sm:space-x-2">
                                    <a href={`tel:${contact.phone}`} className="p-2 bg-gray-200 rounded-full text-gray-700 hover:bg-gray-300 transition-colors" aria-label={`Llamar a ${contact.name}`}>
                                        <PhoneIcon className="w-5 h-5" />
                                    </a>
                                    <a href={whatsappUrl(contact.whatsapp, contact.name)} target="_blank" rel="noopener noreferrer" className="p-2 bg-green-500 rounded-full text-white hover:bg-green-600 transition-colors" aria-label={`Enviar WhatsApp a ${contact.name}`}>
                                        <WhatsAppIcon className="w-5 h-5" />
                                    </a>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default SupportContactPage;
