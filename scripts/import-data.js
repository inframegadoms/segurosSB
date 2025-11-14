/**
 * Script para importar datos de asegurados desde Excel/CSV a Supabase
 * 
 * Uso:
 * 1. Instala las dependencias: npm install
 * 2. Crea un archivo .env.local con tus credenciales de Supabase
 * 3. Coloca tu archivo Excel/CSV en la carpeta scripts/
 * 4. Ejecuta: node scripts/import-data.js <archivo.xlsx o archivo.csv>
 */

import XLSX from 'xlsx';
import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Cargar variables de entorno
dotenv.config({ path: path.join(__dirname, '../.env.local') });

// Configuración de Supabase
const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Error: Faltan las variables de entorno VITE_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY');
  console.error('   Crea un archivo .env.local con estas variables');
  process.exit(1);
}

// Usar service role key para poder crear usuarios en Auth
const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Función para limpiar y convertir valores
function cleanValue(value) {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed === '' || trimmed === 'N/A' || trimmed === '-') return null;
    return trimmed;
  }
  return value;
}

// Función para convertir fecha de DD/MM/YYYY a formato ISO
function parseDate(dateStr) {
  if (!dateStr) return null;
  const cleaned = String(dateStr).trim();
  if (!cleaned || cleaned === 'N/A' || cleaned === '-') return null;
  
  // Intentar diferentes formatos
  const formats = [
    /^(\d{2})\/(\d{2})\/(\d{4})$/, // DD/MM/YYYY
    /^(\d{4})-(\d{2})-(\d{2})$/,   // YYYY-MM-DD
  ];
  
  for (const format of formats) {
    const match = cleaned.match(format);
    if (match) {
      if (format === formats[0]) {
        // DD/MM/YYYY
        const [, day, month, year] = match;
        return `${year}-${month}-${day}`;
      } else {
        // YYYY-MM-DD
        return cleaned;
      }
    }
  }
  
  // Si es un número (días desde 1900 en Excel)
  const numDate = Number(cleaned);
  if (!isNaN(numDate) && numDate > 0) {
    const excelEpoch = new Date(1900, 0, 1);
    const date = new Date(excelEpoch.getTime() + (numDate - 2) * 24 * 60 * 60 * 1000);
    return date.toISOString().split('T')[0];
  }
  
  console.warn(`⚠️  No se pudo parsear la fecha: ${dateStr}`);
  return null;
}

// Función para limpiar moneda
function parseCurrency(value) {
  if (!value) return null;
  const cleaned = String(value).replace(/[^0-9.-]/g, '');
  const num = parseFloat(cleaned);
  return isNaN(num) ? null : num;
}

// Función para mapear los datos del Excel a la estructura de la BD
function mapRowToAsegurado(row) {
  return {
    email: cleanValue(row.email || row.Email || row.EMAIL),
    password: cleanValue(row.password || row.Password || row.PASSWORD), // Se usará para crear en Auth
    rfc: cleanValue(row.rfc || row.RFC || row.Rfc),
    companyid: cleanValue(row.companyId || row.companyid || row['companyId'] || row['CompanyId']),
    role: cleanValue(row.role || row.Role) || 'user',
    producto: cleanValue(row.Producto || row.producto),
    num_poliza: cleanValue(row['Num.Poliza'] || row['num.poliza'] || row.num_poliza),
    num_renov: cleanValue(row['Num.Renov'] || row['num.renov'] || row.num_renov),
    certificado: cleanValue(row.Certificado || row.certificado),
    nombre_del_asegurado: cleanValue(row['Nombre del Asegurado'] || row['nombre del asegurado'] || row.nombre_del_asegurado),
    nombre: cleanValue(row.Nombre || row.nombre),
    apellidopaterno: cleanValue(row.ApellidoPaterno || row.apellidopaterno),
    apellidomaterno: cleanValue(row.ApellidoMaterno || row.apellidomaterno),
    parentesco: cleanValue(row.Parentesco || row.parentesco)?.toUpperCase(),
    sexo: cleanValue(row.Sexo || row.sexo)?.toUpperCase(),
    fechanacimiento: parseDate(row.FechaNacimiento || row.fechanacimiento || row['Fecha Nacimiento']),
    edad: row.Edad || row.edad ? parseInt(row.Edad || row.edad) : null,
    fechaingreso: parseDate(row.FechaIngreso || row.fechaingreso || row['Fecha Ingreso']),
    fechaantiguedad: parseDate(row.FechaAntiguedad || row.fechaantiguedad || row['Fecha Antiguedad']),
    primaanual: parseCurrency(row.PrimaAnual || row.primaanual || row['Prima Anual']),
    ideaseg: cleanValue(row.Ideaseg || row.ideaseg),
    stsaseg: cleanValue(row.StsAseg || row.stsaseg),
    subgrupo: cleanValue(row.Subgrupo || row.subgrupo),
    categoria: cleanValue(row.Categoria || row.categoria),
    cis: cleanValue(row.Cis || row.cis),
    no_de_empleado: cleanValue(row['No. de empleado'] || row['no. de empleado'] || row.no_de_empleado),
    dental: cleanValue(row.Dental || row.dental),
    vision: cleanValue(row.Vision || row.vision),
    vigencia: cleanValue(row.Vigencia || row.vigencia),
    suma_asegurada: cleanValue(row['Suma Asegurada'] || row['suma asegurada'] || row.suma_asegurada),
    deducible: cleanValue(row.Deducible || row.deducible),
    coaseguro_nal: cleanValue(row['Coaseguro Nal.'] || row['coaseguro nal.'] || row.coaseguro_nal),
    extranjero: cleanValue(row.Extranjero || row.extranjero),
    coaseguro_ext: cleanValue(row['Coaseguro Ext.'] || row['coaseguro ext.'] || row.coaseguro_ext),
    atencion_telefonica: cleanValue(row['Atencion Telefonica'] || row['atencion telefonica'] || row.atencion_telefonica),
  };
}

// Función para crear usuario en Supabase Auth
async function createAuthUser(email, password) {
  if (!email || !password) {
    console.warn(`⚠️  Saltando creación en Auth: email o password faltante`);
    return null;
  }

  try {
    // Intentar crear el usuario
    const { data, error } = await supabase.auth.admin.createUser({
      email: email,
      password: password,
      email_confirm: true, // Confirmar el email automáticamente
    });

    if (error) {
      // Si el usuario ya existe, está bien
      if (error.message.includes('already registered')) {
        console.log(`✓ Usuario ${email} ya existe en Auth`);
        return null;
      }
      throw error;
    }

    console.log(`✓ Usuario creado en Auth: ${email}`);
    return data.user;
  } catch (error) {
    console.error(`❌ Error creando usuario en Auth (${email}):`, error.message);
    return null;
  }
}

// Función principal
async function importData(filePath) {
  console.log(`\n📊 Leyendo archivo: ${filePath}\n`);

  let workbook;
  let sheetName;
  let data;

  // Determinar si es Excel o CSV
  const ext = path.extname(filePath).toLowerCase();
  
  if (ext === '.xlsx' || ext === '.xls') {
    workbook = XLSX.readFile(filePath);
    sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    data = XLSX.utils.sheet_to_json(worksheet);
    console.log(`✓ Archivo Excel leído. Hoja: ${sheetName}`);
  } else if (ext === '.csv') {
    const csvContent = fs.readFileSync(filePath, 'utf-8');
    data = XLSX.utils.sheet_to_json(XLSX.utils.aoa_to_sheet(
      csvContent.split('\n').map(row => row.split(','))
    ));
    console.log(`✓ Archivo CSV leído`);
  } else {
    console.error('❌ Formato de archivo no soportado. Usa .xlsx, .xls o .csv');
    process.exit(1);
  }

  console.log(`📋 Total de filas encontradas: ${data.length}\n`);

  let successCount = 0;
  let errorCount = 0;
  let skippedCount = 0;

  for (let i = 0; i < data.length; i++) {
    const row = data[i];
    const asegurado = mapRowToAsegurado(row);
    
    // Validar campos requeridos
    if (!asegurado.email) {
      console.log(`⏭️  Fila ${i + 1}: Saltada (sin email)`);
      skippedCount++;
      continue;
    }

    if (!asegurado.parentesco) {
      console.log(`⏭️  Fila ${i + 1}: Saltada (sin parentesco)`);
      skippedCount++;
      continue;
    }

    try {
      console.log(`\n📝 Procesando fila ${i + 1}: ${asegurado.email} (${asegurado.parentesco})`);

      // Crear usuario en Auth si es TITULAR y tiene password
      if (asegurado.parentesco === 'TITULAR' && asegurado.password) {
        await createAuthUser(asegurado.email, asegurado.password);
      }

      // Remover password antes de insertar en la BD (ya está en Auth)
      const { password, ...aseguradoData } = asegurado;

      // Insertar en la tabla asegurados
      const { data: inserted, error } = await supabase
        .from('asegurados')
        .insert(aseguradoData)
        .select()
        .single();

      if (error) {
        // Si ya existe, intentar actualizar
        if (error.code === '23505') { // Violación de unique constraint
          console.log(`⚠️  Usuario ${asegurado.email} ya existe, actualizando...`);
          const { error: updateError } = await supabase
            .from('asegurados')
            .update(aseguradoData)
            .eq('email', asegurado.email);

          if (updateError) {
            throw updateError;
          }
          console.log(`✓ Usuario actualizado: ${asegurado.email}`);
        } else {
          throw error;
        }
      } else {
        console.log(`✓ Usuario insertado: ${asegurado.email}`);
      }

      successCount++;
    } catch (error) {
      console.error(`❌ Error en fila ${i + 1} (${asegurado.email}):`, error.message);
      errorCount++;
    }
  }

  // Resumen
  console.log(`\n\n📊 RESUMEN:`);
  console.log(`✓ Exitosos: ${successCount}`);
  console.log(`❌ Errores: ${errorCount}`);
  console.log(`⏭️  Saltados: ${skippedCount}`);
  console.log(`📋 Total procesado: ${data.length}\n`);
}

// Ejecutar
const filePath = process.argv[2];

if (!filePath) {
  console.error('❌ Error: Debes especificar la ruta del archivo');
  console.error('   Uso: node scripts/import-data.js <archivo.xlsx o archivo.csv>');
  process.exit(1);
}

if (!fs.existsSync(filePath)) {
  console.error(`❌ Error: El archivo no existe: ${filePath}`);
  process.exit(1);
}

importData(filePath).catch(error => {
  console.error('❌ Error fatal:', error);
  process.exit(1);
});

