import { supabase } from '../lib/supabase';
import { uploadDocument } from './supabaseStorage';
import { ClaimType } from '../types';

export interface NewClaimData {
    type: ClaimType;
    description: string;
    files: File[];
    userId?: string;
    rfc?: string;
}

export interface SubmitClaimResponse {
    success: boolean;
    caseNumber?: string;
    message?: string;
}

export const submitClaim = async (data: NewClaimData): Promise<SubmitClaimResponse> => {
    try {
        // Generar número de caso
        const caseNumber = `CS-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        
        // Subir archivos al storage
        const uploadedFiles: string[] = [];
        for (let i = 0; i < data.files.length; i++) {
            const file = data.files[i];
            const fileExtension = file.name.split('.').pop();
            const fileName = `${caseNumber}-${i + 1}.${fileExtension}`;
            const filePath = `claims/${caseNumber}/${fileName}`;
            
            try {
                const uploadResult = await uploadDocument(file, filePath, 'documents');
                uploadedFiles.push(uploadResult.url);
            } catch (error) {
                console.error(`Error uploading file ${file.name}:`, error);
                // Continuar con los demás archivos aunque uno falle
            }
        }

        // Guardar la reclamación en la base de datos
        const { data: claimData, error: claimError } = await supabase
            .from('claims')
            .insert({
                case_number: caseNumber,
                claim_type: data.type,
                description: data.description,
                file_urls: uploadedFiles,
                user_id: data.userId || null,
                rfc: data.rfc || null,
                status: 'pending',
            })
            .select()
            .single();

        if (claimError) {
            console.error('Error saving claim:', claimError);
            return {
                success: false,
                message: 'Error al guardar la reclamación en la base de datos.',
            };
        }

        return {
            success: true,
            caseNumber: caseNumber,
            message: `Trámite enviado con éxito. Se ha generado el folio ${caseNumber}.`,
        };
    } catch (error) {
        console.error('Error submitting claim:', error);
        return {
            success: false,
            message: 'Hubo un error al enviar el trámite. Por favor, inténtelo de nuevo.',
        };
    }
};

// Función para obtener las reclamaciones de un usuario
export const getUserClaims = async (rfc: string) => {
    const { data, error } = await supabase
        .from('claims')
        .select('*')
        .eq('rfc', rfc)
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching claims:', error);
        return [];
    }

    return data || [];
};

