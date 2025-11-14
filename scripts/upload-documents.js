/**
 * Script para subir documentos a Supabase Storage
 * 
 * Uso:
 * node scripts/upload-documents.js <ruta-al-archivo> <companyId> <certificado> <tipo>
 * 
 * Tipos: certificado, condiciones, endoso
 * 
 * Ejemplo:
 * node scripts/upload-documents.js "C:\ruta\certificado.pdf" 1875374 100 certificado "ENRIQUE_GALLEGOS_TREVIÑO"
 */

import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env.local') });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Error: Faltan las variables de entorno VITE_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);
const bucket = 'documents';

async function uploadDocument(filePath, companyId, certificado, tipo, nombreFormateado = null) {
  if (!fs.existsSync(filePath)) {
    console.error(`❌ Error: El archivo no existe: ${filePath}`);
    return false;
  }

  // Construir la ruta en Storage según el tipo
  let storagePath;
  
  switch (tipo.toLowerCase()) {
    case 'certificado':
      if (!nombreFormateado) {
        console.error('❌ Error: Para certificados, necesitas proporcionar el nombre formateado');
        return false;
      }
      storagePath = `${companyId}/${certificado}/certificado_${nombreFormateado}.pdf`;
      break;
    case 'condiciones':
      storagePath = `${companyId}/condiciones_generales.pdf`;
      break;
    case 'endoso':
      storagePath = `${companyId}/endoso.pdf`;
      break;
    default:
      console.error(`❌ Error: Tipo inválido. Usa: certificado, condiciones, o endoso`);
      return false;
  }

  try {
    // Leer el archivo
    const fileBuffer = fs.readFileSync(filePath);
    const fileName = path.basename(filePath);

    console.log(`\n📤 Subiendo archivo...`);
    console.log(`   Archivo local: ${filePath}`);
    console.log(`   Ruta en Storage: ${storagePath}`);

    // Subir el archivo (usar ArrayBuffer para Node.js)
    const arrayBuffer = fileBuffer.buffer.slice(
      fileBuffer.byteOffset,
      fileBuffer.byteOffset + fileBuffer.byteLength
    );

    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(storagePath, arrayBuffer, {
        contentType: 'application/pdf',
        upsert: true, // Sobrescribir si ya existe
      });

    if (error) {
      throw error;
    }

    // Obtener URL pública
    const { data: urlData } = supabase.storage
      .from(bucket)
      .getPublicUrl(storagePath);

    console.log(`✅ Archivo subido exitosamente!`);
    console.log(`   URL pública: ${urlData.publicUrl}`);
    return true;
  } catch (error) {
    console.error(`❌ Error al subir el archivo:`, error.message);
    return false;
  }
}

// Función para subir múltiples archivos desde un directorio
async function uploadFromDirectory(dirPath, companyId, certificado, nombreFormateado) {
  if (!fs.existsSync(dirPath)) {
    console.error(`❌ Error: El directorio no existe: ${dirPath}`);
    return;
  }

  const files = fs.readdirSync(dirPath);
  let successCount = 0;
  let errorCount = 0;

  for (const file of files) {
    const filePath = path.join(dirPath, file);
    const stats = fs.statSync(filePath);
    
    if (!stats.isFile() || !file.toLowerCase().endsWith('.pdf')) {
      continue;
    }

    // Intentar detectar el tipo por el nombre del archivo
    let tipo = null;
    const fileNameLower = file.toLowerCase();
    
    if (fileNameLower.includes('certificado') || fileNameLower.includes('cert')) {
      tipo = 'certificado';
    } else if (fileNameLower.includes('condiciones') || fileNameLower.includes('condicion')) {
      tipo = 'condiciones';
    } else if (fileNameLower.includes('endoso') || fileNameLower.includes('endos')) {
      tipo = 'endoso';
    }

    if (!tipo) {
      console.log(`⏭️  Saltando ${file} (tipo no reconocido)`);
      continue;
    }

    const success = await uploadDocument(filePath, companyId, certificado, tipo, nombreFormateado);
    if (success) {
      successCount++;
    } else {
      errorCount++;
    }
  }

  console.log(`\n📊 RESUMEN:`);
  console.log(`✅ Exitosos: ${successCount}`);
  console.log(`❌ Errores: ${errorCount}`);
}

// Ejecutar
const args = process.argv.slice(2);

if (args.length === 0) {
  console.log(`
📋 Uso del script:

Opción 1 - Subir un archivo individual:
  node scripts/upload-documents.js <archivo> <companyId> <certificado> <tipo> [nombreFormateado]

  Tipos: certificado, condiciones, endoso
  
  Ejemplo:
  node scripts/upload-documents.js "certificado.pdf" 1875374 100 certificado "ENRIQUE_GALLEGOS_TREVIÑO"

Opción 2 - Subir desde un directorio:
  node scripts/upload-documents.js --dir <directorio> <companyId> <certificado> [nombreFormateado]

  Ejemplo:
  node scripts/upload-documents.js --dir "C:\\documentos" 1875374 100 "ENRIQUE_GALLEGOS_TREVIÑO"
`);
  process.exit(0);
}

if (args[0] === '--dir') {
  // Modo directorio
  const [,, dirPath, companyId, certificado, nombreFormateado] = args;
  
  if (!dirPath || !companyId || !certificado) {
    console.error('❌ Error: Faltan argumentos. Usa: --dir <directorio> <companyId> <certificado> [nombreFormateado]');
    process.exit(1);
  }

  uploadFromDirectory(dirPath, companyId, certificado, nombreFormateado);
} else {
  // Modo archivo individual
  const [filePath, companyId, certificado, tipo, nombreFormateado] = args;
  
  if (!filePath || !companyId || !certificado || !tipo) {
    console.error('❌ Error: Faltan argumentos. Usa: <archivo> <companyId> <certificado> <tipo> [nombreFormateado]');
    process.exit(1);
  }

  uploadDocument(filePath, companyId, certificado, tipo, nombreFormateado)
    .then(success => {
      process.exit(success ? 0 : 1);
    });
}

