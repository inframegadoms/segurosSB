import { supabase } from '../lib/supabase';
import type { UserProfile, Asegurado } from '../types';

export const login = async (email: string, password: string): Promise<UserProfile> => {
  console.log(`🔐 Intentando login para: ${email}`);
  
  // Intentar autenticación con Supabase Auth
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (authError) {
    console.error('❌ Error de autenticación:', authError);
    
    // Mensajes más específicos según el tipo de error
    if (authError.message.includes('Email not confirmed') || 
        authError.message.includes('email_not_confirmed')) {
      throw new Error('Tu email no ha sido confirmado. Por favor, revisa tu correo y haz clic en el enlace de confirmación. Si no recibiste el email, contacta al administrador para confirmar tu cuenta manualmente.');
    }
    
    if (authError.message.includes('Invalid login credentials') ||
        authError.message.includes('invalid_credentials')) {
      throw new Error('Correo o contraseña incorrectos. Por favor, verifica tus datos.');
    }
    
    if (authError.message.includes('User not found')) {
      throw new Error('Usuario no encontrado. Verifica que el email sea correcto o contacta al administrador.');
    }
    
    throw new Error(`Error de autenticación: ${authError.message}`);
  }

  if (!authData.user) {
    throw new Error('Error al obtener los datos del usuario.');
  }

  // Obtener el perfil completo del usuario desde la tabla asegurados
  // Nota: PostgreSQL convierte los nombres de columnas a minúsculas si no están entre comillas
  const { data: titularData, error: titularError } = await supabase
    .from('asegurados')
    .select('*')
    .eq('email', email)
    .eq('parentesco', 'TITULAR')
    .single();

  if (titularError) {
    console.error('Error fetching titular:', titularError);
    // Si el error es porque no encontró el registro, dar un mensaje más específico
    if (titularError.code === 'PGRST116' || titularError.code === '42P01') {
      throw new Error('Usuario no encontrado o no es un titular.');
    }
    throw new Error(`Error al buscar usuario: ${titularError.message}`);
  }

  if (!titularData) {
    throw new Error('Usuario no encontrado o no es un titular.');
  }

  // Validar que tenga companyid (ahora en minúsculas)
  const companyId = titularData.companyid;
  if (!companyId) {
    throw new Error('ERROR_MISSING_COMPANY_ID');
  }

  // Obtener dependientes
  const certificado = titularData.certificado;
  const { data: dependientesData, error: dependientesError } = await supabase
    .from('asegurados')
    .select('*')
    .eq('companyid', companyId)
    .eq('certificado', certificado)
    .neq('parentesco', 'TITULAR');

  const dependientes: Asegurado[] = dependientesData || [];

  // Obtener información de la empresa
  const { data: empresaData } = await supabase
    .from('empresas')
    .select('*')
    .eq('id', companyId)
    .single();

  // Mapear los datos de la base de datos (minúsculas) al tipo Asegurado (con mayúsculas)
  const titular: Asegurado = {
    ...titularData,
    email: titularData.email || email,
    role: titularData.role || 'user',
    companyId: companyId,
    // Mapear campos de minúsculas a mayúsculas para compatibilidad con el tipo
    Certificado: titularData.certificado,
    Parentesco: titularData.parentesco,
    Nombre: titularData.nombre,
    ApellidoPaterno: titularData.apellidopaterno,
    ApellidoMaterno: titularData.apellidomaterno,
    'Nombre del Asegurado': titularData.nombre_del_asegurado,
    Producto: titularData.producto,
    'Num.Poliza': titularData.num_poliza,
    'Num.Renov': titularData.num_renov,
    Sexo: titularData.sexo,
    FechaNacimiento: titularData.fechanacimiento,
    Edad: titularData.edad,
    FechaIngreso: titularData.fechaingreso,
    FechaAntiguedad: titularData.fechaantiguedad,
    PrimaAnual: titularData.primaanual,
    Ideaseg: titularData.ideaseg,
    StsAseg: titularData.stsaseg,
    Subgrupo: titularData.subgrupo,
    Categoria: titularData.categoria,
    Cis: titularData.cis,
    'No. de empleado': titularData.no_de_empleado,
    Dental: titularData.dental,
    Vision: titularData.vision,
    Vigencia: titularData.vigencia,
    'Suma Asegurada': titularData.suma_asegurada,
    Deducible: titularData.deducible,
    'Coaseguro Nal.': titularData.coaseguro_nal,
    Extranjero: titularData.extranjero,
    'Coaseguro Ext.': titularData.coaseguro_ext,
    'Atencion Telefonica': titularData.atencion_telefonica,
  } as Asegurado;

  // Mapear dependientes también
  const dependientesMapeados: Asegurado[] = (dependientesData || []).map(dep => ({
    ...dep,
    companyId: dep.companyid,
    Certificado: dep.certificado,
    Parentesco: dep.parentesco,
    Nombre: dep.nombre,
    ApellidoPaterno: dep.apellidopaterno,
    ApellidoMaterno: dep.apellidomaterno,
    'Nombre del Asegurado': dep.nombre_del_asegurado,
    Producto: dep.producto,
    'Num.Poliza': dep.num_poliza,
    'Num.Renov': dep.num_renov,
    Sexo: dep.sexo,
    FechaNacimiento: dep.fechanacimiento,
    Edad: dep.edad,
    FechaIngreso: dep.fechaingreso,
    FechaAntiguedad: dep.fechaantiguedad,
    PrimaAnual: dep.primaanual,
    Ideaseg: dep.ideaseg,
    StsAseg: dep.stsaseg,
    Subgrupo: dep.subgrupo,
    Categoria: dep.categoria,
  } as Asegurado));

  const userProfile: UserProfile = {
    titular,
    dependientes: dependientesMapeados,
    companyName: empresaData?.nombre || empresaData?.name,
    emergencyPhoneNumber: empresaData?.emergencyPhoneNumber || empresaData?.telefono_emergencia,
    spotifyPodcastUrl: empresaData?.spotifyPodcastUrl,
  };

  return userProfile;
};

export const recoverPassword = async (email: string): Promise<{ message: string }> => {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  });

  if (error) {
    throw new Error('Ocurrió un error al intentar recuperar la contraseña.');
  }

  return {
    message: 'Se ha enviado un correo electrónico con las instrucciones para restablecer tu contraseña.',
  };
};

export const logout = async (): Promise<void> => {
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw new Error('Error al cerrar sesión.');
  }
};

export const getCurrentUser = async () => {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
};

