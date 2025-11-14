import { supabase } from '../lib/supabase';

/**
 * Verifica si un usuario existe en Supabase Auth y su estado
 */
export const checkUserStatus = async (email: string): Promise<{
  exists: boolean;
  confirmed: boolean;
  message: string;
}> => {
  try {
    // Intentar iniciar sesión para verificar si el usuario existe y está confirmado
    // Usamos una contraseña temporal solo para verificar
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: 'temp_check_password_12345', // Contraseña temporal solo para verificar
    });

    if (error) {
      // Si el error es de contraseña incorrecta, el usuario existe pero la contraseña es incorrecta
      if (error.message.includes('Invalid login credentials') || 
          error.message.includes('Email not confirmed')) {
        return {
          exists: true,
          confirmed: error.message.includes('Email not confirmed') ? false : true,
          message: error.message.includes('Email not confirmed') 
            ? 'Usuario existe pero requiere confirmación de email'
            : 'Usuario existe',
        };
      }
      
      // Si el error es que el usuario no existe
      if (error.message.includes('User not found')) {
        return {
          exists: false,
          confirmed: false,
          message: 'Usuario no existe en Auth',
        };
      }

      return {
        exists: false,
        confirmed: false,
        message: `Error: ${error.message}`,
      };
    }

    // Si llegamos aquí, el usuario existe y está confirmado (aunque la contraseña sea incorrecta)
    return {
      exists: true,
      confirmed: true,
      message: 'Usuario existe y está confirmado',
    };
  } catch (error) {
    return {
      exists: false,
      confirmed: false,
      message: `Error al verificar usuario: ${error instanceof Error ? error.message : 'Error desconocido'}`,
    };
  }
};

/**
 * Intenta confirmar un usuario manualmente (solo para debugging)
 * Nota: Esto no funcionará desde el frontend sin service role key
 */
export const confirmUserEmail = async (email: string): Promise<boolean> => {
  // Esta función requiere service role key, no está disponible desde el frontend
  // Se debe hacer desde el dashboard de Supabase o un endpoint serverless
  console.warn('confirmUserEmail requiere service role key. Usa el dashboard de Supabase para confirmar usuarios.');
  return false;
};

