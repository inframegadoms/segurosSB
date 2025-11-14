-- Script SQL de ejemplo para insertar datos manualmente
-- Puedes ejecutar esto directamente en el SQL Editor de Supabase

-- IMPORTANTE: Primero debes crear el usuario en Supabase Auth desde el Dashboard
-- Authentication > Users > Add User
-- Email: egallegostrevino@gmail.com
-- Password: (la que quieras usar)

-- Luego ejecuta este INSERT:

INSERT INTO asegurados (
    email,
    rfc,
    companyid,
    producto,
    num_poliza,
    num_renov,
    certificado,
    nombre_del_asegurado,
    nombre,
    apellidopaterno,
    apellidomaterno,
    parentesco,
    sexo,
    fechanacimiento,
    edad,
    fechaingreso,
    fechaantiguedad,
    primaanual,
    ideaseg,
    stsaseg,
    subgrupo,
    categoria
) VALUES (
    'egallegostrevino@gmail.com',
    'GATE840625EU6',  -- RFC vacío
    '1875374',
    'GMMC',
    '4285',
    NULL,  -- Num.Renov vacío
    '100',
    'HERNAN HERNANDEZ HINOJOSA',
    'HERNAN',
    'HERNANDEZ',
    'HINOJOSA',
    'TITULAR',
    'M',
    '1975-06-18',  -- Fecha en formato YYYY-MM-DD
    50,
    '2025-09-10',
    '2007-11-05',
    21652.58,  -- PrimaAnual sin formato de moneda
    '45838890',
    'ACT',
    '1',
    '1'
)
ON CONFLICT (email) DO UPDATE SET
    rfc = EXCLUDED.rfc,
    companyid = EXCLUDED.companyid,
    producto = EXCLUDED.producto,
    num_poliza = EXCLUDED.num_poliza,
    num_renov = EXCLUDED.num_renov,
    certificado = EXCLUDED.certificado,
    nombre_del_asegurado = EXCLUDED.nombre_del_asegurado,
    nombre = EXCLUDED.nombre,
    apellidopaterno = EXCLUDED.apellidopaterno,
    apellidomaterno = EXCLUDED.apellidomaterno,
    parentesco = EXCLUDED.parentesco,
    sexo = EXCLUDED.sexo,
    fechanacimiento = EXCLUDED.fechanacimiento,
    edad = EXCLUDED.edad,
    fechaingreso = EXCLUDED.fechaingreso,
    fechaantiguedad = EXCLUDED.fechaantiguedad,
    primaanual = EXCLUDED.primaanual,
    ideaseg = EXCLUDED.ideaseg,
    stsaseg = EXCLUDED.stsaseg,
    subgrupo = EXCLUDED.subgrupo,
    categoria = EXCLUDED.categoria,
    updated_at = NOW();

-- Nota: Si quieres insertar múltiples registros, puedes usar múltiples VALUES:
-- INSERT INTO asegurados (...) VALUES (...), (...), (...);

