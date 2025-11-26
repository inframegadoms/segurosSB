import React, { useState, useEffect } from 'react';
import type { Page, UserProfile } from '../types';
import { ArrowLeftIcon, DocumentTextIcon, ArrowDownTrayIcon, InformationCircleIcon } from '../components/Icons';
import { getDriveDocuments } from '../services/supabaseDatabase';
import type { DriveDocumentUrls } from '../services/supabaseDatabase';

interface DocumentVaultPageProps {
  user: UserProfile;
  onNavigate: (page: Page) => void;
}

const DocumentVaultPage: React.FC<DocumentVaultPageProps> = ({ user, onNavigate }) => {
    const [urls, setUrls] = useState<DriveDocumentUrls | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchedFilenames, setSearchedFilenames] = useState({
        certificate: '',
        conditions: '',
        endorsement: ''
    });

    useEffect(() => {
        const fetchDocuments = async () => {
            const userCompanyId = user.titular?.companyId;
            const userCertificado = user.titular?.Certificado;
            const userName = user.titular?.['Nombre del Asegurado'];

            const formattedName = userName ? userName.trim().toUpperCase().replace(/\s+/g, '_') : '[FALTA_NOMBRE]';

            const filenames = {
                certificate: `${userCompanyId || '[FALTA_ID_EMPRESA]'}/${userCertificado || '[FALTA_CERTIFICADO]'}/certificado_${formattedName}.pdf`,
                conditions: `${userCompanyId || '[FALTA_ID_EMPRESA]'}/condiciones_generales.pdf`,
                endorsement: `${userCompanyId || '[FALTA_ID_EMPRESA]'}/endoso.pdf`
            };
            setSearchedFilenames(filenames);

            if (!userCompanyId || !userCertificado || !userName) {
                setError("No se pudieron buscar los documentos porque falta el ID de Empresa, el Certificado o el Nombre del Asegurado en el perfil del usuario.");
                setUrls({ certificateUrl: null, conditionsUrl: null, endorsementUrl: null });
                setLoading(false);
                return;
            }

            try {
                const driveParams = {
                    companyId: userCompanyId, 
                    certNum: userCertificado,
                    userName: userName,
                };
                const driveUrls = await getDriveDocuments(driveParams);
                setUrls(driveUrls);

            } catch (err) {
                console.error("Error fetching documents:", err);
                setError(err instanceof Error ? err.message : "Ocurrió un error al conectar con el servidor para buscar los documentos.");
                setUrls({ certificateUrl: null, conditionsUrl: null, endorsementUrl: null });
            } finally {
                setLoading(false);
            }
        };
        fetchDocuments();
    }, [user.titular]);

    const renderNoDocumentsFound = () => (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 text-yellow-800 p-4 rounded-r-lg">
            <div className="flex items-center">
                <InformationCircleIcon className="w-6 h-6 mr-3"/>
                <h4 className="font-bold">No se encontraron documentos</h4>
            </div>
            {error && <p className="mt-2 text-sm font-semibold">{error}</p>}
            <p className="mt-2 text-sm">
                No pudimos localizar los archivos de tu póliza en Supabase Storage. Esto usualmente se debe a que los archivos no han sido subidos aún o la estructura de carpetas no coincide con lo esperado.
            </p>
            <p className="mt-2 text-sm">
                Por favor, verifica con el administrador que los archivos existan en Supabase Storage con las siguientes rutas:
            </p>
            <ul className="list-disc list-inside mt-2 text-sm space-y-1 font-mono bg-gray-100 p-2 rounded break-all">
                <li>Certificado: {searchedFilenames.certificate}</li>
                <li>Condiciones: {searchedFilenames.conditions}</li>
                <li>Endoso: {searchedFilenames.endorsement}</li>
            </ul>
            <p className="mt-2 text-sm text-gray-600">
                <strong>Estructura esperada en Supabase Storage:</strong><br/>
                Bucket: <code className="bg-gray-200 px-1 rounded">documents</code><br/>
                Ruta: <code className="bg-gray-200 px-1 rounded">{user.titular?.companyId || '[companyId]'}/[certificado]/certificado_[nombre].pdf</code>
            </p>
        </div>
    );

    const renderContent = () => {
        if (loading) {
            return <p className="text-center text-gray-500 py-4">Buscando documentos...</p>;
        }

        if (error || !urls || (!urls.certificateUrl && !urls.conditionsUrl && !urls.endorsementUrl)) {
            return renderNoDocumentsFound();
        }

        return (
            <div className="space-y-4">
                <div className={`bg-gray-50 p-3 sm:p-4 rounded-lg border flex justify-between items-center shadow-sm ${!urls.certificateUrl ? 'opacity-60' : ''}`}>
                    <span className="text-gray-800 font-medium text-sm sm:text-base">Mi Certificado</span>
                    <a 
                        href={urls.certificateUrl || undefined} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        download="Mi_Certificado.pdf"
                        className={`inline-flex items-center text-white font-bold py-2 px-3 sm:px-4 rounded-lg transition-colors text-sm ${!urls.certificateUrl ? 'bg-gray-400 cursor-not-allowed' : 'bg-brand-blue hover:bg-brand-blue-light'}`}
                        aria-disabled={!urls.certificateUrl}
                        onClick={(e) => !urls.certificateUrl && e.preventDefault()}
                    >
                        <ArrowDownTrayIcon className="w-4 h-4 mr-2" />
                        Descargar
                    </a>
                </div>
                 <div className={`bg-gray-50 p-3 sm:p-4 rounded-lg border flex justify-between items-center shadow-sm ${!urls.conditionsUrl ? 'opacity-60' : ''}`}>
                    <span className="text-gray-800 font-medium text-sm sm:text-base">Condiciones Generales</span>
                    <a 
                        href={urls.conditionsUrl || undefined} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        download="Condiciones_Generales.pdf"
                        className={`inline-flex items-center text-white font-bold py-2 px-3 sm:px-4 rounded-lg transition-colors text-sm ${!urls.conditionsUrl ? 'bg-gray-400 cursor-not-allowed' : 'bg-brand-blue hover:bg-brand-blue-light'}`}
                        aria-disabled={!urls.conditionsUrl}
                        onClick={(e) => !urls.conditionsUrl && e.preventDefault()}
                    >
                        <ArrowDownTrayIcon className="w-4 h-4 mr-2" />
                        Descargar
                    </a>
                </div>
                 <div className={`bg-gray-50 p-3 sm:p-4 rounded-lg border flex justify-between items-center shadow-sm ${!urls.endorsementUrl ? 'opacity-60' : ''}`}>
                    <span className="text-gray-800 font-medium text-sm sm:text-base">Endoso de Póliza</span>
                    <a 
                        href={urls.endorsementUrl || undefined} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        download="Endoso_de_Poliza.pdf"
                        className={`inline-flex items-center text-white font-bold py-2 px-3 sm:px-4 rounded-lg transition-colors text-sm ${!urls.endorsementUrl ? 'bg-gray-400 cursor-not-allowed' : 'bg-brand-blue hover:bg-brand-blue-light'}`}
                        aria-disabled={!urls.endorsementUrl}
                        onClick={(e) => !urls.endorsementUrl && e.preventDefault()}
                    >
                        <ArrowDownTrayIcon className="w-4 h-4 mr-2" />
                        Descargar
                    </a>
                </div>
            </div>
        );
    };

    return (
        <div className="container mx-auto max-w-2xl">
            <button onClick={() => onNavigate('dashboard')} className="flex items-center text-sm text-brand-blue hover:underline mb-4">
                <ArrowLeftIcon className="w-4 h-4 mr-1" />
                Volver al Inicio
            </button>
            <div className="bg-white rounded-lg shadow-xl p-6">
                 <div className="flex items-center mb-6">
                    <DocumentTextIcon className="w-8 h-8 text-brand-blue-light mr-3"/>
                    <h2 className="text-2xl font-bold text-brand-blue-dark">Documentos de la Póliza</h2>
                </div>
                {renderContent()}
            </div>
        </div>
    );
};

export default DocumentVaultPage;