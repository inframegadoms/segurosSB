
import React from 'react';
import type { Page, UserProfile } from '../types';
import { ArrowLeftIcon } from '../components/Icons';

interface WhatToDoPageProps {
  user: UserProfile;
  onNavigate: (page: Page) => void;
}

const WhatToDoPage: React.FC<WhatToDoPageProps> = ({ user, onNavigate }) => {
    return (
        <div className="container mx-auto max-w-2xl">
            <button onClick={() => onNavigate('dashboard')} className="flex items-center text-sm text-brand-blue hover:underline mb-4">
                <ArrowLeftIcon className="w-4 h-4 mr-1" />
                Volver al Inicio
            </button>

            <div className="bg-white rounded-lg shadow-xl p-6">
                <h2 className="text-2xl font-bold text-brand-blue-dark mb-6">¿Qué hacer en caso de Siniestro?</h2>
                
                <div className="space-y-6">
                    <div>
                        <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-2">1. Emergencia Médica</h3>
                        <p className="text-gray-600">
                            <strong>Busca atención inmediata:</strong> Tu salud es la prioridad. Acude al hospital más cercano de la red médica.
                            Si no es posible, ve a cualquier hospital y luego tramita el reembolso.
                        </p>
                        <p className="text-gray-600 mt-2">
                            <strong>Reporta a la aseguradora:</strong> Llama al número de emergencia de tu póliza (disponible en la sección "Reportar Siniestro Aseguradora") para reportar el ingreso al hospital.
                        </p>
                    </div>

                    <div>
                        <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-2">2. Cirugía Programada o Tratamiento</h3>
                        <p className="text-gray-600">
                            <strong>Contacta a 910 Seguros:</strong> Antes de cualquier procedimiento programado, contáctanos para iniciar el trámite de autorización.
                        </p>
                         <p className="text-gray-600 mt-2">
                            <strong>Reúne la documentación:</strong> Necesitarás un informe médico detallado, los estudios que justifiquen el procedimiento y una cotización del hospital (si aplica).
                        </p>
                        <p className="text-gray-600 mt-2">
                           Nosotros gestionaremos la carta de autorización con la aseguradora para que solo pagues el deducible y coaseguro correspondiente.
                        </p>
                    </div>

                    <div>
                        <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-2">3. Reembolso de Gastos</h3>
                        <p className="text-gray-600">
                           Si pagaste por una consulta, estudios o medicamentos, puedes solicitar el reembolso.
                        </p>
                        <p className="text-gray-600 mt-2">
                            <strong>Usa la App:</strong> Ve a la sección "Reclamar Siniestro", elige "Reembolso" y sigue los pasos para subir tus documentos.
                        </p>
                         <p className="text-gray-600 mt-2">
                            <strong>Documentos necesarios:</strong> Facturas a nombre del titular, informe médico, recetas, e interpretación de estudios.
                        </p>
                    </div>

                    <div className="bg-blue-50 border-l-4 border-brand-blue-light text-brand-blue-dark p-4 rounded-r-lg">
                        <p className="font-bold">¡Recuerda!</p>
                        <p>Siempre ten a la mano tu credencial digital. Para cualquier duda, contáctanos a través del botón de WhatsApp.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default WhatToDoPage;