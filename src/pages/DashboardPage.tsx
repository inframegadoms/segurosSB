import React, { useRef } from 'react';
import type { Page, UserProfile, AdminSettings, Asegurado } from '../types';
import DashboardCard from '../components/DashboardCard';
import { toPng } from 'html-to-image';
import {
  ShareIcon,
  HospitalIcon,
  DocumentTextIcon,
  PhoneIcon,
  HomeInsuranceIcon,
  WhatsAppIcon,
  LogoutIcon,
} from '../components/Icons';

interface DashboardPageProps {
  user: UserProfile;
  onNavigate: (page: Page) => void;
  onLogout: () => void;
  settings: AdminSettings;
}

const DashboardPage: React.FC<DashboardPageProps> = ({ user, onNavigate, onLogout, settings }) => {
  const { titular, dependientes, companyName } = user;
  const cardRef = useRef<HTMLDivElement>(null);
  const allMembers = [titular, ...dependientes];

  const formatCurrency = (value: string | number | undefined) => {
    if (value === undefined || value === null) return 'N/A';
    const numberValue = Number(String(value).replace(/[^0-9.-]+/g,""));
    if (isNaN(numberValue)) return value.toString();
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(numberValue);
  }

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      // Use UTC methods to prevent timezone shifts from changing the date
      const day = String(date.getUTCDate()).padStart(2, '0');
      const month = String(date.getUTCMonth() + 1).padStart(2, '0'); // Month is 0-indexed
      const year = date.getUTCFullYear();
      return `${day}/${month}/${year}`;
    } catch (error) {
      console.error("Could not format date:", dateString, error);
      return dateString; // Return original if formatting fails
    }
  };


  const handleShare = async () => {
    if (!cardRef.current) return;
    try {
        const dataUrl = await toPng(cardRef.current, { cacheBust: true, pixelRatio: 2 });
        const blob = await (await fetch(dataUrl)).blob();
        const file = new File([blob], 'credencial-poliza.png', { type: 'image/png' });

        if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({
                title: 'Credencial de Póliza',
                text: `Credencial de mi póliza de ${companyName}.`,
                files: [file],
            });
        } else {
            const a = document.createElement('a');
            a.href = dataUrl;
            a.download = 'credencial-poliza.png';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            alert("Tu credencial ha sido descargada. La función de compartir no es compatible con tu navegador.");
        }
    } catch (error) {
        console.error('Error al compartir la credencial:', error);
        alert('No se pudo compartir o descargar la credencial.');
    }
  };

  const handleWhatsAppClick = () => {
    const message = `Hola, necesito ayuda con mi póliza de ${companyName}.`;
    const url = `https://wa.me/${settings.whatsAppNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="container mx-auto max-w-2xl">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold text-brand-blue-dark text-center flex-1">HOFFMANN QUALITY TOOLS MEXICO</h1>
        <button
          onClick={onLogout}
          className="flex items-center text-sm text-red-600 hover:text-red-800 hover:underline ml-4"
          title="Cerrar sesión"
        >
          <LogoutIcon className="w-5 h-5 mr-1" />
          <span className="hidden sm:inline">Salir</span>
        </button>
      </div>
      
      {/* Credential Card */}
      <div ref={cardRef} className="bg-white rounded-lg shadow-lg overflow-hidden mb-4">
        <div className="p-4">
          <div className="flex justify-between items-start">
            <h2 className="text-3xl font-extrabold text-brand-blue flex items-center">
              Allianz
              <svg className="w-8 h-8 ml-2" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="24" cy="24" r="20" stroke="#003366" strokeWidth="4"/>
                <line x1="16" y1="18" x2="16" y2="30" stroke="#003366" strokeWidth="4"/>
                <line x1="24" y1="18" x2="24" y2="30" stroke="#003366" strokeWidth="4"/>
                <line x1="32" y1="18" x2="32" y2="30" stroke="#003366" strokeWidth="4"/>
              </svg>
            </h2>
            <div className="text-right text-[10px] sm:text-xs text-gray-600 leading-tight">
              <p className="font-semibold">Allianz México, S.A.</p>
              <p>Compañía de Seguros</p>
            </div>
          </div>
          <hr className="my-2 border-gray-200" />
          <div className="grid grid-cols-2 gap-x-4 text-[10px] font-medium text-gray-800">
            <div>
              <p><strong className="font-bold">No. Póliza:</strong> {titular.Producto}{titular['Num.Poliza']}</p>
              <p><strong className="font-bold">Cis:</strong> {titular.Certificado}</p>
              <p><strong className="font-bold">No. de empleado:</strong> {titular['No. de empleado'] ?? '0'}</p>
              <p><strong className="font-bold">Dental:</strong> {titular.Dental ?? 'NO'}</p>
              <p><strong className="font-bold">Visión:</strong> {titular.Vision ?? 'NO'}</p>
            </div>
            <div className="text-right">
              <p><strong className="font-bold">Vigencia:</strong> {formatDate(titular.FechaIngreso)} al 10/09/2026</p>
              <p><strong className="font-bold">Suma Asegurada:</strong> {formatCurrency(5000000)}</p>
              <p><strong className="font-bold">Deducible:</strong> {formatCurrency(5000)}</p>
              <p><strong className="font-bold">Coaseguro Nal.:</strong> 10% TOPE 30,000</p>
            </div>
          </div>
        </div>

        <div className="px-4 pb-2">
          <table className="w-full text-left text-[9px] sm:text-[10px] table-fixed font-medium">
            <thead>
              <tr className="border-b-2 border-gray-300">
                <th className="font-bold text-blue-700 w-[60%] py-1">Asegurado</th>
                <th className="font-bold text-blue-700 w-[25%] py-1">Parentesco</th>
                <th className="font-bold text-blue-700 w-[15%] text-center py-1">Edad</th>
              </tr>
            </thead>
            <tbody>
              {allMembers.map((member: Asegurado, index: number) => (
                <tr key={index} className="border-b border-gray-200 last:border-b-0">
                  <td className="py-1 pr-1 whitespace-nowrap overflow-hidden text-ellipsis font-bold text-black">{member['Nombre del Asegurado']}</td>
                  <td className="py-1 font-bold text-black">{member.Parentesco}</td>
                  <td className="py-1 text-center font-bold text-black">{member.Edad}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-brand-blue text-white text-[8px] sm:text-[10px] p-2 text-center break-words font-semibold leading-tight">
          <strong>ATENCIÓN TELEFÓNICA:</strong> Ciudad de México / 24 hrs. (55) 5201.3181 | <strong>Canadá y E.U.A.</strong> 1877.809.7986 | <strong>Interior de la República</strong> 01800.1111.400 | <strong>Otros Países</strong> 1305.459.4873
        </div>
      </div>
      
      <div className="text-center mb-6">
        <button
          onClick={handleShare}
          className="inline-flex items-center justify-center bg-brand-accent hover:bg-blue-500 text-white font-bold py-2 px-5 rounded-lg transition-colors shadow-md text-sm"
        >
          <ShareIcon className="w-4 h-4 mr-2" />
          <span>Compartir</span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
        <DashboardCard
          title="Red Médica"
          icon={<HospitalIcon className="w-8 h-8" />}
          onClick={() => onNavigate('medicalNetwork')}
        />
        <DashboardCard
          title="Certificado y Documentos"
          icon={<DocumentTextIcon className="w-8 h-8" />}
          onClick={() => onNavigate('documentVault')}
        />
         <DashboardCard
          title="Cotizar Otro Seguro"
          icon={<HomeInsuranceIcon className="w-8 h-8" />}
          onClick={() => onNavigate('insuranceQuote')}
        />
      </div>

      <div className="space-y-4">
        <button
          onClick={() => onNavigate('emergencyCall')}
          className="w-full bg-white rounded-lg shadow-lg p-4 flex items-center text-left transform hover:-translate-y-1 transition-transform duration-300 ease-in-out"
        >
          <PhoneIcon className="w-8 h-8 text-red-500 mr-4" />
          <div>
            <h3 className="font-semibold text-brand-blue-dark">{settings.emergencyCallButtonTitle}</h3>
            <p className="text-sm text-gray-500">Contacto directo en caso de emergencia.</p>
          </div>
        </button>
        <button
          onClick={handleWhatsAppClick}
          className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-4 rounded-lg shadow-lg flex items-center justify-center text-left transition-colors"
        >
          <WhatsAppIcon className="w-6 h-6 mr-3" />
          <span>{settings.whatsAppButtonTitle}</span>
        </button>
      </div>
    </div>
  );
};

export default DashboardPage;