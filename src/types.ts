export type Page =
  | 'login'
  | 'dashboard'
  | 'medicalNetwork'
  | 'claims'
  | 'newClaim'
  | 'whatToDo'
  | 'emergencyCall'
  | 'documentVault'
  | 'insuranceQuote'
  | 'support'
  | 'supportContact'
  | 'adminDashboard'
  | 'superAdmin';

export interface Asegurado {
  // Columnas para la App
  id?: string;
  email?: string;
  password?: string;
  rfc?: string;
  companyId?: string;
  role?: 'admin' | string;
  // Columnas del Layout de la Aseguradora
  Producto: string;
  'Num.Poliza': string;
  'Num.Renov': string;
  Certificado: string;
  'Nombre del Asegurado': string;
  Nombre: string;
  ApellidoPaterno: string;
  ApellidoMaterno: string;
  Parentesco: 'TITULAR' | 'CONYUGE' | 'HIJO(A)' | string;
  Sexo: 'M' | 'F';
  FechaNacimiento: string;
  Edad: number;
  FechaIngreso: string;
  FechaAntiguedad: string;
  PrimaAnual: number;
  Ideaseg: string;
  StsAseg: string;
  Subgrupo: string;
  Categoria: string;
  // New fields from the image to be displayed on the policy card
  Cis?: string | number;
  'No. de empleado'?: string | number;
  Dental?: string;
  Vision?: string;
  Vigencia?: string;
  'Suma Asegurada'?: string | number;
  Deducible?: string | number;
  'Coaseguro Nal.'?: string;
  Extranjero?: string;
  'Coaseguro Ext.'?: string;
  'Atencion Telefonica'?: string;
}

export interface UserProfile {
  titular: Asegurado;
  dependientes: Asegurado[];
  companyName?: string;
  emergencyPhoneNumber?: string;
  spotifyPodcastUrl?: string;
}

export interface StatusUpdate {
  date: string;
  status: string;
  notes: string;
}

export enum ClaimType {
  Reimbursement = 'Reembolso',
  Authorization = 'Programación de Cirugía/Estudio',
  Incident = 'Reporte de Accidente',
}

export interface PolicyCondition {
    id: string;
    companyId: string;
    title: string;
    content: string; // HTML content
}

export interface Document {
    id: string;
    rfc: string;
    title: string;
    description: string;
    url: string;
    created_at?: string;
}

export interface SupportContact {
    id: string;
    name: string;
    role: string;
    phone: string;
    whatsapp: string;
    imageUrl: string;
}

export interface AdminSettings {
    whatsAppButtonTitle: string;
    whatsAppNumber: string;
    whatToDoButtonTitle: string;
    emergencyCallButtonTitle: string;
    emergencyCallNumber: string;
}

