
import React from 'react';
import type { Page } from '../types';
import { ArrowLeftIcon, HospitalIcon, ArrowTopRightOnSquareIcon } from '../components/Icons';

interface MedicalNetworkPageProps {
  onNavigate: (page: Page) => void;
}

const MedicalNetworkPage: React.FC<MedicalNetworkPageProps> = ({ onNavigate }) => {
  const directoryUrl = "https://www.allianz.com.mx/servicios/consultas/directorio-medico.html";

  return (
    <div className="container mx-auto max-w-2xl">
      <button onClick={() => onNavigate('dashboard')} className="flex items-center text-sm text-brand-blue hover:underline mb-4">
        <ArrowLeftIcon className="w-4 h-4 mr-1" />
        Volver al Inicio
      </button>

      <div className="bg-white rounded-lg shadow-xl p-6 text-center">
        <div className="flex justify-center mb-4">
          <HospitalIcon className="w-12 h-12 text-brand-blue-light" />
        </div>
        <h2 className="text-2xl font-bold text-brand-blue-dark mb-2">Directorio Médico de Allianz</h2>
        <p className="text-gray-600 mb-6">
          Serás redirigido al sitio oficial de Allianz para acceder al directorio médico más completo y actualizado.
        </p>

        <a
          href={directoryUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center bg-brand-blue hover:bg-brand-blue-light text-white font-bold py-3 px-6 rounded-lg transition-colors text-lg shadow-md"
        >
          <span>Consultar Directorio</span>
          <ArrowTopRightOnSquareIcon className="w-5 h-5 ml-2" />
        </a>

        <div className="mt-8 bg-blue-50 border-l-4 border-brand-accent text-blue-800 p-4 rounded-r-lg text-left text-sm">
          <p className="font-bold">Nota Importante:</p>
          <p>Al hacer clic, se abrirá una nueva pestaña en tu navegador. Para regresar, simplemente cierra esa pestaña.</p>
        </div>
      </div>
    </div>
  );
};

export default MedicalNetworkPage;