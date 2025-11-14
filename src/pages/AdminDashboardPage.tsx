import React from 'react';
import { LogoutIcon, InformationCircleIcon } from '../components/Icons';

interface AdminDashboardPageProps {
  onLogout: () => void;
  onNavigate: (page: import('../types').Page) => void;
}

const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({ onLogout, onNavigate }) => {

  const formatColumns = [
    { name: 'email', desc: 'Correo para iniciar sesión (solo para Parentesco=TITULAR)' },
    { name: 'password', desc: 'Contraseña para iniciar sesión (solo para Parentesco=TITULAR)' },
    { name: 'rfc', desc: 'RFC del titular (usado para buscar documentos)' },
    { name: 'companyId', desc: 'ID único de la empresa (ej: innovatec, sin mayúsculas ni espacios). Debe estar en la hoja "Empresas".' },
    { name: 'role', desc: 'Opcional. Escribir "admin" para dar acceso de administrador.'},
    { name: 'Producto', desc: 'Nombre del producto de seguro' },
    { name: 'Num.Poliza', desc: 'Número de la póliza' },
    { name: 'Certificado', desc: 'ID que agrupa a una familia (debe ser el mismo para titular y sus dependientes)' },
    { name: 'Parentesco', desc: 'Valores exactos: TITULAR, CONYUGE, HIJO(A)' },
    { name: '...', desc: 'El resto de las columnas del layout de la aseguradora.' },
  ];


  return (
    <div className="container mx-auto max-w-2xl">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-brand-blue-dark">Panel de Administrador</h2>
        <div className="flex items-center space-x-4">
          <button 
            onClick={() => onNavigate('superAdmin')} 
            className="px-4 py-2 bg-brand-blue text-white rounded-lg hover:bg-brand-blue-light text-sm"
          >
            Super Admin
          </button>
          <button onClick={onLogout} className="flex items-center text-sm text-red-600 hover:underline">
            <LogoutIcon className="w-4 h-4 mr-1" />
            Cerrar Sesión
          </button>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow-xl p-8">
        
        <div className="p-4 bg-gray-50 rounded-lg border">
          <div className="flex items-center">
            <InformationCircleIcon className="w-6 h-6 mr-2 text-brand-blue" />
            <h3 className="text-xl font-semibold text-gray-800">Formato de la Hoja "BaseDatosAsegurados"</h3>
          </div>
          <p className="text-sm text-gray-600 mt-2 mb-3">
            Para que la aplicación funcione correctamente, asegúrate de que tu hoja de cálculo en Google Sheets tenga las siguientes columnas. Los nombres deben coincidir <strong>exactamente</strong>.
          </p>
          <ul className="list-disc list-inside text-sm text-gray-700 space-y-2">
            {formatColumns.map(col => (
               <li key={col.name}><strong className="font-mono bg-gray-200 py-0.5 px-1 rounded">{col.name}</strong>: {col.desc}</li>
            ))}
          </ul>
        </div>

      </div>
    </div>
  );
};

export default AdminDashboardPage;