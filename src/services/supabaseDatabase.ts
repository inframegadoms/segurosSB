import { supabase } from '../lib/supabase';
import type { PolicyCondition, Document, SupportContact } from '../types';

export interface DriveDocumentUrls {
  certificateUrl: string | null;
  conditionsUrl: string | null;
  endorsementUrl: string | null;
}

export const getPolicyConditions = async (companyId: string): Promise<PolicyCondition[]> => {
  if (!companyId) return [];
  
  const { data, error } = await supabase
    .from('policy_conditions')
    .select('*')
    .eq('companyid', companyId)
    .order('title', { ascending: true });

  if (error) {
    console.error('Error fetching policy conditions:', error);
    return [];
  }

  // Mapear los datos de minúsculas a mayúsculas para compatibilidad
  return (data || []).map(item => ({
    id: item.id,
    companyId: item.companyid,
    title: item.title,
    content: item.content,
  }));
};

export const getDocuments = async (rfc: string): Promise<Document[]> => {
  if (!rfc) return [];

  const { data, error } = await supabase
    .from('documents')
    .select('*')
    .eq('rfc', rfc)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching documents:', error);
    return [];
  }

  return data || [];
};

export const getSupportContacts = async (): Promise<SupportContact[]> => {
  const { data, error } = await supabase
    .from('support_contacts')
    .select('*')
    .order('name', { ascending: true });

  if (error) {
    console.error('Error fetching support contacts:', error);
    return [];
  }

  return data || [];
};

export const getDriveDocuments = async (params: {
  certNum: string;
  companyId: string;
  userName: string;
}): Promise<DriveDocumentUrls> => {
  // Buscar documentos directamente en Supabase Storage
  const bucket = 'documents';
  
  // Construir las rutas esperadas de los archivos
  // Formatear el nombre: mayúsculas, sin espacios, normalizar acentos
  const formatName = (name: string): string => {
    if (!name) return 'UNKNOWN';
    return name
      .trim()
      .toUpperCase()
      .replace(/\s+/g, '_')
      .normalize('NFD') // Normalizar para separar acentos
      .replace(/[\u0300-\u036f]/g, ''); // Eliminar acentos
  };
  
  const formattedName = formatName(params.userName);
  
  console.log('🔍 Buscando documentos con parámetros:', {
    companyId: params.companyId,
    certNum: params.certNum,
    userName: params.userName,
    formattedName,
  });
  
  const filePaths = {
    certificate: `${params.companyId}/${params.certNum}/certificado_${formattedName}.pdf`,
    conditions: `${params.companyId}/condiciones_generales.pdf`,
    endorsement: `${params.companyId}/endoso.pdf`,
  };
  
  console.log('📁 Rutas esperadas:', filePaths);

  // Función para obtener URL pública
  const getPublicUrl = (path: string): string => {
    const { data } = supabase.storage
      .from(bucket)
      .getPublicUrl(path);
    return data.publicUrl;
  };

  // Obtener las URLs públicas
  const certificateUrl = getPublicUrl(filePaths.certificate);
  const conditionsUrl = getPublicUrl(filePaths.conditions);
  const endorsementUrl = getPublicUrl(filePaths.endorsement);

  // Verificar existencia usando list() de Supabase Storage
  // Este método es más confiable que HEAD requests que pueden fallar por CORS
  const verifyFileExists = async (filePath: string): Promise<boolean> => {
    try {
      const pathParts = filePath.split('/');
      const directory = pathParts.slice(0, -1).join('/');
      const fileName = pathParts[pathParts.length - 1];
      
      // Listar el directorio
      const { data, error } = await supabase.storage
        .from(bucket)
        .list(directory, {
          limit: 100,
        });
      
      if (error) {
        console.log(`Error listing ${directory}:`, error.message);
        return false;
      }
      
      if (!data || data.length === 0) {
        return false;
      }
      
      // Buscar el archivo (exacto o normalizado sin acentos)
      // También buscar variaciones: con/sin prefijos, mayúsculas/minúsculas, doble extensión
      const normalizedFileName = fileName.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      
      // Limpiar extensiones dobles y crear variaciones del nombre
      const cleanFileName = fileName.replace(/\.pdf\.pdf$/i, '.pdf');
      const fileNameWithoutExt = cleanFileName.replace(/\.pdf$/i, '');
      
      // Crear patrones de búsqueda flexibles
      const searchPatterns = [
        fileName, // Nombre exacto
        cleanFileName, // Sin doble extensión
        fileNameWithoutExt + '.pdf', // Sin extensión + .pdf
        fileNameWithoutExt.toUpperCase() + '.pdf', // Mayúsculas
        fileNameWithoutExt.toLowerCase() + '.pdf', // Minúsculas
        'CERT_' + fileNameWithoutExt.toUpperCase() + '.pdf', // Con prefijo CERT_
        'CERT_CERTIFICADO_' + fileNameWithoutExt.toUpperCase() + '.pdf', // Con prefijo CERT_CERTIFICADO_
        fileNameWithoutExt.charAt(0).toUpperCase() + fileNameWithoutExt.slice(1).toLowerCase() + '.pdf', // Capitalizado
      ];
      
      // Normalizar todos los patrones
      const normalizedPatterns = searchPatterns.map(p => 
        p.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
      );
      
      console.log(`🔎 Buscando archivo: ${fileName}`);
      console.log(`📂 En directorio: ${directory || '(raíz)'}`);
      console.log(`📋 Archivos disponibles (${data.length}):`, data.map(f => `  - ${f.name} (tipo: ${f.id ? 'archivo' : 'carpeta'})`));
      
      const found = data.some(file => {
        // Ignorar carpetas (archivos tienen id, carpetas no)
        if (!file.id) return false;
        
        // Normalizar el nombre del archivo para comparar
        const normalizedFile = file.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
        
        // Verificar si coincide con alguno de los patrones
        const matches = normalizedPatterns.some(pattern => {
          // Comparación exacta
          if (normalizedFile === pattern) return true;
          
          // Comparación sin extensión doble
          const fileWithoutDoubleExt = normalizedFile.replace(/\.pdf\.pdf$/, '.pdf');
          if (fileWithoutDoubleExt === pattern) return true;
          
          // Comparación solo el nombre base (sin extensión)
          const fileBase = normalizedFile.replace(/\.pdf(\.pdf)?$/, '');
          const patternBase = pattern.replace(/\.pdf$/, '');
          if (fileBase === patternBase || fileBase.endsWith('_' + patternBase) || fileBase.endsWith(patternBase)) {
            return true;
          }
          
          return false;
        });
        
        if (matches) {
          console.log(`✅ Coincidencia encontrada: ${file.name}`);
        }
        
        return matches;
      });
      
      if (found) {
        console.log(`✓ Archivo encontrado: ${filePath}`);
      } else {
        console.log(`✗ Archivo NO encontrado: ${filePath}`);
        console.log(`  Buscado: ${fileName}`);
        console.log(`  Disponibles: ${data.filter(f => f.id).map(f => f.name).join(', ')}`);
      }
      
      return found;
    } catch (error) {
      console.warn(`Exception verifying ${filePath}:`, error);
      return false;
    }
  };

  // Verificar existencia y obtener el nombre real del archivo
  const findFile = async (filePath: string): Promise<string | null> => {
    try {
      const pathParts = filePath.split('/');
      const directory = pathParts.slice(0, -1).join('/');
      const fileName = pathParts[pathParts.length - 1];
      
      const { data, error } = await supabase.storage
        .from(bucket)
        .list(directory, { limit: 100 });
      
      if (error || !data || data.length === 0) {
        return null;
      }
      
      const cleanFileName = fileName.replace(/\.pdf\.pdf$/i, '.pdf');
      const fileNameWithoutExt = cleanFileName.replace(/\.pdf$/i, '');
      
      // Crear patrones de búsqueda más flexibles
      const searchPatterns = [
        fileName,
        cleanFileName,
        fileNameWithoutExt + '.pdf',
        fileNameWithoutExt.toUpperCase() + '.pdf',
        fileNameWithoutExt.toLowerCase() + '.pdf',
        'CERT_' + fileNameWithoutExt.toUpperCase() + '.pdf',
        'CERT_CERTIFICADO_' + fileNameWithoutExt.toUpperCase() + '.pdf',
        fileNameWithoutExt.charAt(0).toUpperCase() + fileNameWithoutExt.slice(1).toLowerCase() + '.pdf',
      ];
      
      // Normalizar patrones
      const normalizedPatterns = searchPatterns.map(p => 
        p.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
      );
      
      // Extraer el nombre base y también la parte del nombre de persona (para certificados)
      const nameBase = fileNameWithoutExt.toLowerCase();
      // Para certificados, extraer solo la parte del nombre (después de "certificado_")
      const personNamePart = nameBase.includes('certificado_') 
        ? nameBase.split('certificado_')[1] 
        : nameBase;
      
      for (const file of data) {
        if (!file.id) continue; // Ignorar carpetas
        
        const normalizedFile = file.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
        const fileBase = normalizedFile.replace(/\.pdf(\.pdf)?$/, '');
        
        // Verificar coincidencias exactas o parciales
        let matches = false;
        
        // 1. Coincidencia exacta (con o sin doble extensión)
        if (normalizedPatterns.some(pattern => {
          if (normalizedFile === pattern) return true;
          const fileWithoutDoubleExt = normalizedFile.replace(/\.pdf\.pdf$/, '.pdf');
          if (fileWithoutDoubleExt === pattern) return true;
          return false;
        })) {
          matches = true;
        }
        
        // 2. Para certificados: buscar por nombre de persona (puede tener prefijos como CERT_CERTIFICADO_)
        if (!matches && personNamePart && personNamePart !== nameBase) {
          // El archivo debe contener el nombre de la persona
          if (fileBase.includes(personNamePart)) {
            matches = true;
          }
        }
        
        // 3. Coincidencia por nombre base completo
        if (!matches && nameBase && fileBase.includes(nameBase)) {
          matches = true;
        }
        
        // 4. Para endoso y condiciones, búsqueda por palabras clave
        if (!matches) {
          const searchTerms = ['endoso', 'condiciones', 'generales'];
          for (const term of searchTerms) {
            if (nameBase.includes(term) && fileBase.includes(term)) {
              matches = true;
              break;
            }
          }
        }
        
        if (matches) {
          console.log(`✅ Archivo encontrado: ${file.name} (buscado: ${fileName})`);
          // Devolver la ruta completa con el nombre real del archivo
          return directory ? `${directory}/${file.name}` : file.name;
        }
      }
      
      return null;
    } catch (error) {
      console.warn(`Exception finding file ${filePath}:`, error);
      return null;
    }
  };

  // Buscar los archivos reales
  const [certPath, condPath, endPath] = await Promise.all([
    findFile(filePaths.certificate),
    findFile(filePaths.conditions),
    findFile(filePaths.endorsement),
  ]);

  return {
    certificateUrl: certPath ? getPublicUrl(certPath) : null,
    conditionsUrl: condPath ? getPublicUrl(condPath) : null,
    endorsementUrl: endPath ? getPublicUrl(endPath) : null,
  };
};

export const getPolicyPdfUrl = async (): Promise<{ url: string }> => {
  // Esta función puede obtener la URL del PDF desde Supabase Storage
  // Por ahora retornamos una URL mock
  return Promise.resolve({ url: '/mock-full-policy.pdf' });
};

