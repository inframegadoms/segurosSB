-- Esquema de base de datos para Supabase
-- Ejecuta este script en el SQL Editor de Supabase

-- Tabla de empresas
CREATE TABLE IF NOT EXISTS empresas (
    id TEXT PRIMARY KEY,
    nombre TEXT,
    name TEXT,
    emergencyPhoneNumber TEXT,
    telefono_emergencia TEXT,
    spotifyPodcastUrl TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de asegurados
CREATE TABLE IF NOT EXISTS asegurados (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    email TEXT UNIQUE,
    password TEXT, -- Se maneja con Supabase Auth, este campo puede ser opcional
    rfc TEXT,
    companyId TEXT REFERENCES empresas(id),
    role TEXT DEFAULT 'user',
    -- Columnas del layout de la aseguradora
    Producto TEXT,
    "Num.Poliza" TEXT,
    "Num.Renov" TEXT,
    Certificado TEXT,
    "Nombre del Asegurado" TEXT,
    Nombre TEXT,
    ApellidoPaterno TEXT,
    ApellidoMaterno TEXT,
    Parentesco TEXT CHECK (Parentesco IN ('TITULAR', 'CONYUGE', 'HIJO(A)')),
    Sexo TEXT CHECK (Sexo IN ('M', 'F')),
    FechaNacimiento DATE,
    Edad INTEGER,
    FechaIngreso DATE,
    FechaAntiguedad DATE,
    PrimaAnual NUMERIC,
    Ideaseg TEXT,
    StsAseg TEXT,
    Subgrupo TEXT,
    Categoria TEXT,
    Cis TEXT,
    "No. de empleado" TEXT,
    Dental TEXT,
    Vision TEXT,
    Vigencia TEXT,
    "Suma Asegurada" TEXT,
    Deducible TEXT,
    "Coaseguro Nal." TEXT,
    Extranjero TEXT,
    "Coaseguro Ext." TEXT,
    "Atencion Telefonica" TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de condiciones de póliza
CREATE TABLE IF NOT EXISTS policy_conditions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    companyid TEXT REFERENCES empresas(id),
    title TEXT NOT NULL,
    content TEXT NOT NULL, -- HTML content
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de documentos
CREATE TABLE IF NOT EXISTS documents (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    rfc TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    url TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de contactos de soporte
CREATE TABLE IF NOT EXISTS support_contacts (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    phone TEXT NOT NULL,
    whatsapp TEXT NOT NULL,
    imageUrl TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de documentos de Drive/Storage
CREATE TABLE IF NOT EXISTS drive_documents (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    companyid TEXT REFERENCES empresas(id),
    certnum TEXT NOT NULL,
    certificateurl TEXT,
    conditionsurl TEXT,
    endorsementurl TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(companyid, certnum)
);

-- Tabla de reclamaciones (claims)
CREATE TABLE IF NOT EXISTS claims (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    case_number TEXT UNIQUE NOT NULL,
    claim_type TEXT NOT NULL,
    description TEXT NOT NULL,
    file_urls TEXT[], -- Array de URLs de archivos
    user_id UUID REFERENCES auth.users(id), -- ID del usuario de Supabase Auth
    rfc TEXT,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_review', 'approved', 'rejected')),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para mejorar el rendimiento
CREATE INDEX IF NOT EXISTS idx_asegurados_email ON asegurados(email);
CREATE INDEX IF NOT EXISTS idx_asegurados_companyid ON asegurados(companyid);
CREATE INDEX IF NOT EXISTS idx_asegurados_certificado ON asegurados(certificado);
CREATE INDEX IF NOT EXISTS idx_asegurados_parentesco ON asegurados(parentesco);
CREATE INDEX IF NOT EXISTS idx_policy_conditions_companyid ON policy_conditions(companyid);
CREATE INDEX IF NOT EXISTS idx_documents_rfc ON documents(rfc);
CREATE INDEX IF NOT EXISTS idx_drive_documents_company_cert ON drive_documents(companyid, certnum);
CREATE INDEX IF NOT EXISTS idx_claims_user_id ON claims(user_id);
CREATE INDEX IF NOT EXISTS idx_claims_rfc ON claims(rfc);
CREATE INDEX IF NOT EXISTS idx_claims_case_number ON claims(case_number);
CREATE INDEX IF NOT EXISTS idx_claims_status ON claims(status);

-- Habilitar Row Level Security (RLS)
ALTER TABLE empresas ENABLE ROW LEVEL SECURITY;
ALTER TABLE asegurados ENABLE ROW LEVEL SECURITY;
ALTER TABLE policy_conditions ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE drive_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE claims ENABLE ROW LEVEL SECURITY;

-- Políticas RLS básicas (ajusta según tus necesidades de seguridad)
-- Permitir lectura pública de contactos de soporte
CREATE POLICY "Support contacts are viewable by everyone"
    ON support_contacts FOR SELECT
    USING (true);

-- Permitir que los usuarios vean sus propios datos
CREATE POLICY "Users can view their own data"
    ON asegurados FOR SELECT
    USING (auth.uid()::text = email OR auth.role() = 'authenticated');

-- Permitir lectura de condiciones de póliza para usuarios autenticados
CREATE POLICY "Authenticated users can view policy conditions"
    ON policy_conditions FOR SELECT
    USING (auth.role() = 'authenticated');

-- Permitir lectura de documentos propios
CREATE POLICY "Users can view their own documents"
    ON documents FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM asegurados 
            WHERE asegurados.rfc = documents.rfc 
            AND asegurados.email = auth.email()
        )
    );

-- Permitir que los usuarios creen sus propias reclamaciones
CREATE POLICY "Users can create their own claims"
    ON claims FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Permitir que los usuarios vean sus propias reclamaciones
CREATE POLICY "Users can view their own claims"
    ON claims FOR SELECT
    USING (
        auth.uid() = user_id OR
        EXISTS (
            SELECT 1 FROM asegurados 
            WHERE asegurados.rfc = claims.rfc 
            AND asegurados.email = auth.email()
        )
    );

-- Nota: Ajusta estas políticas según tus necesidades específicas de seguridad

