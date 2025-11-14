import { supabase } from '../lib/supabase';
import type { Asegurado } from '../types';

export interface Empresa {
  id: string;
  nombre?: string;
  name?: string;
  emergencyPhoneNumber?: string;
  telefono_emergencia?: string;
  spotifyPodcastUrl?: string;
}

// Crear una nueva empresa
export const createEmpresa = async (empresa: Omit<Empresa, 'id'> & { id?: string }): Promise<Empresa> => {
  // Preparar datos usando nombres de columnas en minúsculas (como están en la BD)
  const empresaData: any = {
    id: empresa.id || `EMP_${Date.now()}`,
    nombre: empresa.nombre || empresa.name,
    name: empresa.name || empresa.nombre,
  };
  
  // Usar telefono_emergencia (minúsculas con guión bajo) si existe, sino intentar emergencyphonenumber
  const phoneValue = empresa.telefono_emergencia || empresa.emergencyPhoneNumber;
  if (phoneValue) {
    empresaData.telefono_emergencia = phoneValue;
  }
  
  // Usar spotifypodcasturl (todo en minúsculas) si existe
  if (empresa.spotifyPodcastUrl) {
    empresaData.spotifypodcasturl = empresa.spotifyPodcastUrl;
  }
  
  const { data, error } = await supabase
    .from('empresas')
    .insert(empresaData)
    .select()
    .single();

  if (error) {
    throw new Error(`Error al crear empresa: ${error.message}`);
  }

  // Mapear de vuelta a formato Empresa
  return {
    ...data,
    emergencyPhoneNumber: data.emergencyphonenumber || data.telefono_emergencia,
    telefono_emergencia: data.telefono_emergencia || data.emergencyphonenumber,
    spotifyPodcastUrl: data.spotifypodcasturl,
  };
};

// Obtener todas las empresas
export const getEmpresas = async (): Promise<Empresa[]> => {
  const { data, error } = await supabase
    .from('empresas')
    .select('*')
    .order('nombre', { ascending: true });

  if (error) {
    console.error('Error fetching empresas:', error);
    return [];
  }

  // Mapear columnas de minúsculas a camelCase para compatibilidad
  return (data || []).map(emp => ({
    ...emp,
    emergencyPhoneNumber: emp.emergencyphonenumber || emp.telefono_emergencia || emp.emergencyPhoneNumber,
    telefono_emergencia: emp.telefono_emergencia || emp.emergencyphonenumber || emp.emergencyPhoneNumber,
    spotifyPodcastUrl: emp.spotifypodcasturl || emp.spotifyPodcastUrl,
  }));
};

// Actualizar empresa
export const updateEmpresa = async (id: string, empresa: Partial<Empresa>): Promise<Empresa> => {
  // Preparar datos usando nombres de columnas en minúsculas
  const empresaData: any = {
    nombre: empresa.nombre || empresa.name,
    name: empresa.name || empresa.nombre,
    updated_at: new Date().toISOString(),
  };
  
  // Usar telefono_emergencia (minúsculas con guión bajo)
  const phoneValue = empresa.telefono_emergencia || empresa.emergencyPhoneNumber;
  if (phoneValue !== undefined) {
    empresaData.telefono_emergencia = phoneValue;
  }
  
  // Usar spotifypodcasturl (todo en minúsculas)
  if (empresa.spotifyPodcastUrl !== undefined) {
    empresaData.spotifypodcasturl = empresa.spotifyPodcastUrl;
  }
  
  const { data, error } = await supabase
    .from('empresas')
    .update(empresaData)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(`Error al actualizar empresa: ${error.message}`);
  }

  // Mapear de vuelta a formato Empresa
  return {
    ...data,
    emergencyPhoneNumber: data.emergencyphonenumber || data.telefono_emergencia,
    telefono_emergencia: data.telefono_emergencia || data.emergencyphonenumber,
    spotifyPodcastUrl: data.spotifypodcasturl,
  };
};

// Eliminar empresa
export const deleteEmpresa = async (id: string): Promise<void> => {
  const { error } = await supabase
    .from('empresas')
    .delete()
    .eq('id', id);

  if (error) {
    throw new Error(`Error al eliminar empresa: ${error.message}`);
  }
};

// Crear asegurado (y usuario en Auth si es TITULAR)
export const createAsegurado = async (
  asegurado: Partial<Asegurado> & { 
    email: string; 
    companyid: string;
    parentesco: string;
    password?: string; // Requerido para TITULARES
  }
): Promise<Asegurado> => {
  // Si es TITULAR y tiene password, crear usuario en Auth primero
  // NOTA: signUp requiere que el email esté confirmado en Supabase
  // Para deshabilitar la confirmación: Settings > Authentication > Email Auth > Desactivar "Confirm email"
  if (asegurado.parentesco === 'TITULAR' && asegurado.password) {
    console.log(`🔐 Intentando crear usuario en Auth: ${asegurado.email}`);
    
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: asegurado.email,
      password: asegurado.password,
      options: {
        emailRedirectTo: undefined, // No redirigir después de confirmar
      },
    });

    if (authError) {
      console.error('❌ Error al crear usuario en Auth:', authError);
      
      // Si el usuario ya existe, continuar (no es un error fatal)
      if (authError.message.includes('already registered') || 
          authError.message.includes('already been registered') ||
          authError.message.includes('User already registered')) {
        console.warn('⚠️ Usuario ya existe en Auth, continuando con la creación del asegurado');
      } else {
        throw new Error(`Error al crear usuario en Auth: ${authError.message}. 
        
IMPORTANTE: Para que los usuarios puedan iniciar sesión inmediatamente:
1. Ve a Supabase Dashboard → Authentication → Settings
2. Desactiva "Confirm email" o "Enable email confirmations"
3. Guarda los cambios

O confirma el usuario manualmente desde Authentication → Users → Seleccionar usuario → Confirm email`);
      }
    } else if (authData) {
      if (authData.user && authData.session) {
        console.log('✅ Usuario creado y sesión iniciada automáticamente');
      } else if (authData.user && !authData.session) {
        // Si se creó pero no hay sesión, significa que requiere confirmación de email
        console.warn('⚠️ Usuario creado pero requiere confirmación de email. El usuario debe confirmar su email antes de poder iniciar sesión.');
        console.warn('💡 Solución: Desactiva la confirmación de email en Supabase Dashboard o confirma el usuario manualmente');
      } else {
        console.warn('⚠️ Usuario creado pero sin datos de usuario');
      }
    }
  }

  // Preparar datos para insertar (convertir a minúsculas según el esquema)
  const aseguradoData: any = {
    email: asegurado.email,
    rfc: asegurado.rfc || null,
    companyid: asegurado.companyid,
    role: asegurado.role || 'user',
    producto: asegurado.Producto || null,
    num_poliza: asegurado['Num.Poliza'] || null,
    num_renov: asegurado['Num.Renov'] || null,
    certificado: asegurado.Certificado || null,
    nombre_del_asegurado: asegurado['Nombre del Asegurado'] || null,
    nombre: asegurado.Nombre || null,
    apellidopaterno: asegurado.ApellidoPaterno || null,
    apellidomaterno: asegurado.ApellidoMaterno || null,
    parentesco: asegurado.parentesco || asegurado.Parentesco || null,
    sexo: asegurado.Sexo || null,
    fechanacimiento: asegurado.FechaNacimiento ? new Date(asegurado.FechaNacimiento).toISOString().split('T')[0] : null,
    edad: asegurado.Edad || null,
    fechaingreso: asegurado.FechaIngreso ? new Date(asegurado.FechaIngreso).toISOString().split('T')[0] : null,
    fechaantiguedad: asegurado.FechaAntiguedad ? new Date(asegurado.FechaAntiguedad).toISOString().split('T')[0] : null,
    primaanual: asegurado.PrimaAnual || null,
    ideaseg: asegurado.Ideaseg || null,
    stsaseg: asegurado.StsAseg || null,
    subgrupo: asegurado.Subgrupo || null,
    categoria: asegurado.Categoria || null,
    cis: asegurado.Cis || null,
    no_de_empleado: asegurado['No. de empleado'] || null,
    dental: asegurado.Dental || null,
    vision: asegurado.Vision || null,
    vigencia: asegurado.Vigencia || null,
    suma_asegurada: asegurado['Suma Asegurada'] || null,
    deducible: asegurado.Deducible || null,
    coaseguro_nal: asegurado['Coaseguro Nal.'] || null,
    extranjero: asegurado.Extranjero || null,
    coaseguro_ext: asegurado['Coaseguro Ext.'] || null,
    atencion_telefonica: asegurado['Atencion Telefonica'] || null,
  };

  console.log('📝 Intentando insertar asegurado en la BD:', {
    email: aseguradoData.email,
    companyid: aseguradoData.companyid,
    parentesco: aseguradoData.parentesco,
    nombre: aseguradoData.nombre,
  });

  const { data, error } = await supabase
    .from('asegurados')
    .insert(aseguradoData)
    .select()
    .single();

  if (error) {
    console.error('❌ Error al insertar asegurado:', error);
    console.error('📋 Datos que se intentaron insertar:', aseguradoData);
    throw new Error(`Error al crear asegurado en la base de datos: ${error.message}. 
    
Detalles del error:
- Código: ${error.code || 'N/A'}
- Mensaje: ${error.message}
- Detalles: ${error.details || 'N/A'}

Verifica:
1. Que el companyid existe en la tabla empresas
2. Que las políticas RLS permiten la inserción
3. Que todos los campos requeridos están presentes`);
  }

  console.log('✅ Asegurado insertado exitosamente en la BD:', data);

  // Mapear de vuelta al formato Asegurado
  return {
    ...data,
    companyId: data.companyid,
    Certificado: data.certificado,
    Parentesco: data.parentesco,
    Nombre: data.nombre,
    ApellidoPaterno: data.apellidopaterno,
    ApellidoMaterno: data.apellidomaterno,
    'Nombre del Asegurado': data.nombre_del_asegurado,
    Producto: data.producto,
    'Num.Poliza': data.num_poliza,
    'Num.Renov': data.num_renov,
    Sexo: data.sexo,
    FechaNacimiento: data.fechanacimiento,
    Edad: data.edad,
    FechaIngreso: data.fechaingreso,
    FechaAntiguedad: data.fechaantiguedad,
    PrimaAnual: data.primaanual,
    Ideaseg: data.ideaseg,
    StsAseg: data.stsaseg,
    Subgrupo: data.subgrupo,
    Categoria: data.categoria,
  } as Asegurado;
};

// Obtener todos los asegurados
export const getAsegurados = async (companyId?: string): Promise<Asegurado[]> => {
  let query = supabase
    .from('asegurados')
    .select('*')
    .order('nombre', { ascending: true });

  if (companyId) {
    query = query.eq('companyid', companyId);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching asegurados:', error);
    return [];
  }

  // Mapear a formato Asegurado
  return (data || []).map(item => ({
    ...item,
    companyId: item.companyid,
    Certificado: item.certificado,
    Parentesco: item.parentesco,
    Nombre: item.nombre,
    ApellidoPaterno: item.apellidopaterno,
    ApellidoMaterno: item.apellidomaterno,
    'Nombre del Asegurado': item.nombre_del_asegurado,
    Producto: item.producto,
    'Num.Poliza': item.num_poliza,
    'Num.Renov': item.num_renov,
    Sexo: item.sexo,
    FechaNacimiento: item.fechanacimiento,
    Edad: item.edad,
    FechaIngreso: item.fechaingreso,
    FechaAntiguedad: item.fechaantiguedad,
    PrimaAnual: item.primaanual,
    Ideaseg: item.ideaseg,
    StsAseg: item.stsaseg,
    Subgrupo: item.subgrupo,
    Categoria: item.categoria,
  } as Asegurado));
};

// Actualizar asegurado
export const updateAsegurado = async (id: string, asegurado: Partial<Asegurado>): Promise<Asegurado> => {
  const aseguradoData: any = {
    email: asegurado.email,
    rfc: asegurado.rfc,
    companyid: asegurado.companyId,
    role: asegurado.role,
    producto: asegurado.Producto,
    num_poliza: asegurado['Num.Poliza'],
    num_renov: asegurado['Num.Renov'],
    certificado: asegurado.Certificado,
    nombre_del_asegurado: asegurado['Nombre del Asegurado'],
    nombre: asegurado.Nombre,
    apellidopaterno: asegurado.ApellidoPaterno,
    apellidomaterno: asegurado.ApellidoMaterno,
    parentesco: asegurado.Parentesco,
    sexo: asegurado.Sexo,
    fechanacimiento: asegurado.FechaNacimiento ? new Date(asegurado.FechaNacimiento).toISOString().split('T')[0] : null,
    edad: asegurado.Edad,
    fechaingreso: asegurado.FechaIngreso ? new Date(asegurado.FechaIngreso).toISOString().split('T')[0] : null,
    fechaantiguedad: asegurado.FechaAntiguedad ? new Date(asegurado.FechaAntiguedad).toISOString().split('T')[0] : null,
    primaanual: asegurado.PrimaAnual,
    ideaseg: asegurado.Ideaseg,
    stsaseg: asegurado.StsAseg,
    subgrupo: asegurado.Subgrupo,
    categoria: asegurado.Categoria,
    updated_at: new Date().toISOString(),
  };

  // Eliminar campos undefined
  Object.keys(aseguradoData).forEach(key => {
    if (aseguradoData[key] === undefined) {
      delete aseguradoData[key];
    }
  });

  const { data, error } = await supabase
    .from('asegurados')
    .update(aseguradoData)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(`Error al actualizar asegurado: ${error.message}`);
  }

  return {
    ...data,
    companyId: data.companyid,
    Certificado: data.certificado,
    Parentesco: data.parentesco,
  } as Asegurado;
};

// Eliminar asegurado
export const deleteAsegurado = async (id: string, email?: string): Promise<void> => {
  // NOTA: La eliminación de usuarios de Auth requiere service role key
  // Por ahora solo eliminamos el asegurado de la base de datos
  // Para eliminar usuarios de Auth, se necesita un endpoint serverless o usar la consola de Supabase
  
  const { error } = await supabase
    .from('asegurados')
    .delete()
    .eq('id', id);

  if (error) {
    throw new Error(`Error al eliminar asegurado: ${error.message}`);
  }
  
  // Log para indicar que el usuario de Auth debe eliminarse manualmente si es necesario
  if (email) {
    console.warn(`Asegurado eliminado. Si ${email} tiene cuenta en Auth, elimínala manualmente desde la consola de Supabase.`);
  }
};

