
import React, { useState } from 'react';
import { submitClaim } from '../services/supabaseClaims';
import { ClaimType } from '../types';
import type { Page, UserProfile } from '../types';
import { ArrowLeftIcon } from '../components/Icons';
import { getCurrentUser } from '../services/supabaseAuth';

interface NewClaimPageProps {
    onNavigate: (page: Page) => void;
    user?: UserProfile;
}

const NewClaimPage: React.FC<NewClaimPageProps> = ({ onNavigate, user }) => {
    const [claimType, setClaimType] = useState<ClaimType>(ClaimType.Reimbursement);
    const [description, setDescription] = useState('');
    const [files, setFiles] = useState<File[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitStatus, setSubmitStatus] = useState<{success: boolean, message: string} | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setFiles(Array.from(e.target.files));
        }
    };
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if(!description || files.length === 0) {
            alert('Por favor complete la descripción y adjunte al menos un archivo.');
            return;
        }
        setIsSubmitting(true);
        try {
            const currentUser = await getCurrentUser();
            const result = await submitClaim({
                type: claimType, 
                description, 
                files,
                userId: currentUser?.id,
                rfc: user?.titular?.rfc
            });
            if(result.success) {
                setSubmitStatus({success: true, message: `Trámite enviado con éxito. Se ha generado el folio ${result.caseNumber} y se ha enviado una notificación por correo al personal de 910.`});
            } else {
                setSubmitStatus({success: false, message: result.message || 'Hubo un error al enviar el trámite. Por favor, inténtelo de nuevo.'});
            }
        } catch (error) {
            console.error('Error submitting claim:', error);
            setSubmitStatus({success: false, message: 'Hubo un error al enviar el trámite. Por favor, inténtelo de nuevo.'});
        } finally {
            setIsSubmitting(false);
        }
    };

     if (submitStatus) {
        return (
            <div className="container mx-auto max-w-lg">
                <div className="bg-white rounded-lg shadow-xl p-8 text-center">
                    <h3 className={`text-2xl font-bold mb-4 ${submitStatus.success ? 'text-green-600' : 'text-red-600'}`}>{submitStatus.success ? '¡Trámite Enviado!' : 'Error'}</h3>
                    <p className="mt-2 text-gray-700">{submitStatus.message}</p>
                    <button onClick={() => onNavigate('dashboard')} className="mt-8 bg-brand-blue text-white font-bold py-2 px-8 rounded-lg hover:bg-brand-blue-light transition-colors">
                        Volver al Inicio
                    </button>
                </div>
            </div>
        );
    }
    
    return (
        <div className="container mx-auto max-w-lg">
             <button onClick={() => onNavigate('dashboard')} className="flex items-center text-sm text-brand-blue hover:underline mb-4">
                <ArrowLeftIcon className="w-4 h-4 mr-1" />
                Volver al Inicio
            </button>

            <div className="bg-white rounded-lg shadow-xl">
                 <div className="p-6 border-b">
                    <h2 className="text-2xl font-bold text-brand-blue-dark">Reclamar un Siniestro</h2>
                </div>
                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Tipo de Trámite</label>
                        <select value={claimType} onChange={(e) => setClaimType(e.target.value as ClaimType)} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-brand-accent focus:border-brand-accent sm:text-sm rounded-md">
                            <option>{ClaimType.Reimbursement}</option>
                            <option>{ClaimType.Authorization}</option>
                            <option>{ClaimType.Incident}</option>
                        </select>
                    </div>
                    <div>
                        <label htmlFor="description" className="block text-sm font-medium text-gray-700">Descripción Detallada</label>
                        <textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} rows={4} className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md focus:ring-brand-accent focus:border-brand-accent" placeholder="Ej: Consulta médica, estudios de laboratorio, reporte de accidente..."></textarea>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Adjuntar Documentos (PDF, JPG)</label>
                        <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                            <div className="space-y-1 text-center">
                                <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true"><path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                                <div className="flex text-sm text-gray-600"><label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-brand-blue-light hover:text-brand-accent focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-brand-accent"><span>Subir archivos</span><input id="file-upload" name="file-upload" type="file" multiple className="sr-only" onChange={handleFileChange}/></label><p className="pl-1">o arrastrar y soltar</p></div>
                                <p className="text-xs text-gray-500">{files.length > 0 ? `${files.length} archivo(s) seleccionados` : 'PNG, JPG, PDF de hasta 10MB'}</p>
                            </div>
                        </div>
                    </div>
                    <div className="flex justify-end pt-2">
                        <button type="submit" disabled={isSubmitting} className="w-full bg-brand-blue hover:bg-brand-blue-light text-white font-bold py-3 px-4 rounded-lg disabled:bg-gray-400 transition-colors">
                            {isSubmitting ? 'Enviando...' : 'Generar Folio y Enviar'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default NewClaimPage;