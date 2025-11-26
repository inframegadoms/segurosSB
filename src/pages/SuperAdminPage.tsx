import React, { useState, useEffect } from 'react';
import type { Page, Asegurado } from '../types';
import { 
  createEmpresa, 
  getEmpresas, 
  updateEmpresa, 
  deleteEmpresa,
  createAsegurado,
  getAsegurados,
  updateAsegurado,
  deleteAsegurado,
  type Empresa
} from '../services/supabaseAdmin';
import { ArrowLeftIcon, PlusIcon, PencilIcon, TrashIcon } from '../components/Icons';
import { uploadDocument } from '../services/supabaseStorage';
import { supabase } from '../lib/supabase';

interface SuperAdminPageProps {
  onNavigate: (page: Page) => void;
  onLogout: () => void;
}

const SuperAdminPage: React.FC<SuperAdminPageProps> = ({ onNavigate, onLogout }) => {
  const [activeTab, setActiveTab] = useState<'empresas' | 'asegurados'>('empresas');
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [asegurados, setAsegurados] = useState<Asegurado[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  // Estados para formularios
  const [showEmpresaForm, setShowEmpresaForm] = useState(false);
  const [showAseguradoForm, setShowAseguradoForm] = useState(false);
  const [editingEmpresa, setEditingEmpresa] = useState<Empresa | null>(null);
  const [editingAsegurado, setEditingAsegurado] = useState<Asegurado | null>(null);

  // Formulario empresa
  const [empresaForm, setEmpresaForm] = useState({
    id: '',
    nombre: '',
    emergencyPhoneNumber: '',
    spotifyPodcastUrl: '',
  });

  // Formulario asegurado
  const [aseguradoForm, setAseguradoForm] = useState({
    email: '',
    password: '',
    rfc: '',
    companyid: '',
    nombre: '',
    apellidopaterno: '',
    apellidomaterno: '',
    parentesco: 'TITULAR' as 'TITULAR' | 'CONYUGE' | 'HIJO(A)',
    sexo: 'M' as 'M' | 'F',
    certificado: '',
    fechanacimiento: '',
    edad: '',
  });

  // Archivos para documentos
  const [documentFiles, setDocumentFiles] = useState({
    certificado: null as File | null,
    condiciones: null as File | null,
    endoso: null as File | null,
  });

  // Estado para autocomplete de empresas
  const [empresaSearch, setEmpresaSearch] = useState('');
  const [showEmpresaDropdown, setShowEmpresaDropdown] = useState(false);
  const [filteredEmpresas, setFilteredEmpresas] = useState<Empresa[]>([]);

  useEffect(() => {
    loadData();
  }, [activeTab]);

  // Cargar empresas cuando se abre el formulario de asegurado
  useEffect(() => {
    if (showAseguradoForm && activeTab === 'asegurados') {
      loadEmpresasForSelect();
    }
  }, [showAseguradoForm, activeTab]);

  // Filtrar empresas según búsqueda
  useEffect(() => {
    if (empresaSearch.trim() === '') {
      setFilteredEmpresas(empresas);
    } else {
      const searchLower = empresaSearch.toLowerCase();
      const filtered = empresas.filter(emp => 
        emp.id.toLowerCase().includes(searchLower) ||
        (emp.nombre || emp.name || '').toLowerCase().includes(searchLower)
      );
      setFilteredEmpresas(filtered);
    }
  }, [empresaSearch, empresas]);

  const loadEmpresasForSelect = async () => {
    try {
      const data = await getEmpresas();
      setEmpresas(data);
      setFilteredEmpresas(data);
    } catch (err) {
      console.error('Error al cargar empresas:', err);
    }
  };

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      if (activeTab === 'empresas') {
        const data = await getEmpresas();
        setEmpresas(data);
      } else {
        const data = await getAsegurados();
        setAsegurados(data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEmpresa = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      await createEmpresa(empresaForm);
      setSuccess('Empresa creada exitosamente');
      setShowEmpresaForm(false);
      setEmpresaForm({ id: '', nombre: '', emergencyPhoneNumber: '', spotifyPodcastUrl: '' });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al crear empresa');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateEmpresa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEmpresa) return;

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      await updateEmpresa(editingEmpresa.id, empresaForm);
      setSuccess('Empresa actualizada exitosamente');
      setShowEmpresaForm(false);
      setEditingEmpresa(null);
      setEmpresaForm({ id: '', nombre: '', emergencyPhoneNumber: '', spotifyPodcastUrl: '' });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al actualizar empresa');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteEmpresa = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar esta empresa?')) return;

    setLoading(true);
    setError(null);
    try {
      await deleteEmpresa(id);
      setSuccess('Empresa eliminada exitosamente');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al eliminar empresa');
    } finally {
      setLoading(false);
    }
  };

  // Función para formatear nombre (igual que en supabaseDatabase.ts)
  const formatName = (name: string): string => {
    if (!name) return 'UNKNOWN';
    return name
      .trim()
      .toUpperCase()
      .replace(/\s+/g, '_')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  };

  const handleCreateAsegurado = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      // Primero subir los documentos si existen
      const userName = `${aseguradoForm.nombre} ${aseguradoForm.apellidopaterno} ${aseguradoForm.apellidomaterno}`.trim();
      const formattedName = formatName(userName);
      const companyId = aseguradoForm.companyid;
      const certNum = aseguradoForm.certificado;

      if (companyId && certNum) {
        // Subir certificado si existe
        if (documentFiles.certificado) {
          const certPath = `${companyId}/${certNum}/certificado_${formattedName}.pdf`;
          try {
            await uploadDocument(documentFiles.certificado, certPath, 'documents');
            console.log('✅ Certificado subido:', certPath);
          } catch (err) {
            console.warn('Error al subir certificado:', err);
            // Continuar aunque falle la subida del documento
          }
        }

        // Subir condiciones generales si existe (solo una vez por empresa, permitir sobrescribir)
        if (documentFiles.condiciones) {
          const condPath = `${companyId}/condiciones_generales.pdf`;
          try {
            // Usar upsert para permitir sobrescribir si ya existe
            const { data, error } = await supabase.storage
              .from('documents')
              .upload(condPath, documentFiles.condiciones, {
                cacheControl: '3600',
                upsert: true, // Permitir sobrescribir
              });
            if (error) throw error;
            console.log('✅ Condiciones generales subidas:', condPath);
          } catch (err) {
            console.warn('Error al subir condiciones:', err);
          }
        }

        // Subir endoso si existe (solo una vez por empresa, permitir sobrescribir)
        if (documentFiles.endoso) {
          const endosoPath = `${companyId}/endoso.pdf`;
          try {
            // Usar upsert para permitir sobrescribir si ya existe
            const { data, error } = await supabase.storage
              .from('documents')
              .upload(endosoPath, documentFiles.endoso, {
                cacheControl: '3600',
                upsert: true, // Permitir sobrescribir
              });
            if (error) throw error;
            console.log('✅ Endoso subido:', endosoPath);
          } catch (err) {
            console.warn('Error al subir endoso:', err);
          }
        }
      }

      // Crear el asegurado
      console.log('📝 Creando asegurado con datos:', {
        email: aseguradoForm.email,
        companyid: aseguradoForm.companyid,
        parentesco: aseguradoForm.parentesco,
        nombre: aseguradoForm.nombre,
      });
      
      const aseguradoCreado = await createAsegurado({
        email: aseguradoForm.email,
        password: aseguradoForm.password,
        rfc: aseguradoForm.rfc,
        companyid: aseguradoForm.companyid,
        Nombre: aseguradoForm.nombre,
        ApellidoPaterno: aseguradoForm.apellidopaterno,
        ApellidoMaterno: aseguradoForm.apellidomaterno,
        Parentesco: aseguradoForm.parentesco,
        Sexo: aseguradoForm.sexo,
        Certificado: aseguradoForm.certificado,
        FechaNacimiento: aseguradoForm.fechanacimiento,
        Edad: aseguradoForm.edad ? parseInt(aseguradoForm.edad) : undefined,
        'Nombre del Asegurado': userName,
        parentesco: aseguradoForm.parentesco,
      });
      
      console.log('✅ Asegurado creado exitosamente:', aseguradoCreado);
      
      let successMsg = 'Asegurado creado exitosamente';
      if (documentFiles.certificado || documentFiles.condiciones || documentFiles.endoso) {
        successMsg += ' y documentos subidos';
      }
      if (aseguradoForm.parentesco === 'TITULAR' && aseguradoForm.password) {
        successMsg += '. Nota: Si la confirmación de email está activada en Supabase, el usuario debe confirmar su email antes de poder iniciar sesión.';
      }
      setSuccess(successMsg);
      setShowAseguradoForm(false);
      setAseguradoForm({
        email: '',
        password: '',
        rfc: '',
        companyid: '',
        nombre: '',
        apellidopaterno: '',
        apellidomaterno: '',
        parentesco: 'TITULAR',
        sexo: 'M',
        certificado: '',
        fechanacimiento: '',
        edad: '',
      });
      setDocumentFiles({
        certificado: null,
        condiciones: null,
        endoso: null,
      });
      setEmpresaSearch('');
      setShowEmpresaDropdown(false);
      await loadData();
    } catch (err) {
      console.error('❌ Error completo al crear asegurado:', err);
      const errorMessage = err instanceof Error ? err.message : 'Error al crear asegurado';
      setError(errorMessage);
      
      // Si el error menciona RLS o políticas, dar instrucciones específicas
      if (errorMessage.includes('row-level security') || errorMessage.includes('RLS')) {
        setError(`${errorMessage}

💡 Solución: Ejecuta el script supabase-admin-policies.sql en el SQL Editor de Supabase para permitir que los admins creen asegurados.`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAsegurado = async (id: string, email?: string) => {
    if (!confirm('¿Estás seguro de eliminar este asegurado?')) return;

    setLoading(true);
    setError(null);
    try {
      await deleteAsegurado(id, email);
      setSuccess('Asegurado eliminado exitosamente');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al eliminar asegurado');
    } finally {
      setLoading(false);
    }
  };

  const openEditEmpresa = (empresa: Empresa) => {
    setEditingEmpresa(empresa);
    setEmpresaForm({
      id: empresa.id,
      nombre: empresa.nombre || empresa.name || '',
      emergencyPhoneNumber: empresa.emergencyPhoneNumber || empresa.telefono_emergencia || '',
      spotifyPodcastUrl: empresa.spotifyPodcastUrl || '',
    });
    setShowEmpresaForm(true);
  };

  const openEditAsegurado = (asegurado: Asegurado) => {
    setEditingAsegurado(asegurado);
    const companyId = asegurado.companyId || '';
    // Buscar la empresa para mostrar su nombre
    const empresa = empresas.find(emp => emp.id === companyId);
    const empresaDisplay = empresa 
      ? `${empresa.id} - ${empresa.nombre || empresa.name || empresa.id}`
      : companyId;
    
    setAseguradoForm({
      email: asegurado.email || '',
      password: '', // No mostrar password
      rfc: asegurado.rfc || '',
      companyid: companyId,
      nombre: asegurado.Nombre || '',
      apellidopaterno: asegurado.ApellidoPaterno || '',
      apellidomaterno: asegurado.ApellidoMaterno || '',
      parentesco: (asegurado.Parentesco || 'TITULAR') as 'TITULAR' | 'CONYUGE' | 'HIJO(A)',
      sexo: (asegurado.Sexo || 'M') as 'M' | 'F',
      certificado: asegurado.Certificado || '',
      fechanacimiento: asegurado.FechaNacimiento || '',
      edad: asegurado.Edad?.toString() || '',
    });
    setEmpresaSearch(empresaDisplay);
    setShowEmpresaDropdown(false);
    setShowAseguradoForm(true);
  };

  return (
    <div className="container mx-auto max-w-6xl">
      <div className="flex items-center justify-between mb-6">
        <button 
          onClick={() => onNavigate('dashboard')} 
          className="flex items-center text-sm text-brand-blue hover:underline"
        >
          <ArrowLeftIcon className="w-4 h-4 mr-1" />
          Volver
        </button>
        <button
          onClick={onLogout}
          className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
        >
          Cerrar Sesión
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-xl p-6">
        <h1 className="text-3xl font-bold text-brand-blue-dark mb-6">Panel de Super Administrador</h1>

        {/* Tabs */}
        <div className="flex space-x-4 mb-6 border-b">
          <button
            onClick={() => setActiveTab('empresas')}
            className={`px-4 py-2 font-medium ${
              activeTab === 'empresas'
                ? 'text-brand-blue border-b-2 border-brand-blue'
                : 'text-gray-500 hover:text-brand-blue'
            }`}
          >
            Empresas
          </button>
          <button
            onClick={() => setActiveTab('asegurados')}
            className={`px-4 py-2 font-medium ${
              activeTab === 'asegurados'
                ? 'text-brand-blue border-b-2 border-brand-blue'
                : 'text-gray-500 hover:text-brand-blue'
            }`}
          >
            Asegurados
          </button>
        </div>

        {/* Mensajes */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
            {success}
          </div>
        )}

        {/* Tab: Empresas */}
        {activeTab === 'empresas' && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-brand-blue-dark">Gestión de Empresas</h2>
              <button
                onClick={() => {
                  setEditingEmpresa(null);
                  setEmpresaForm({ id: '', nombre: '', emergencyPhoneNumber: '', spotifyPodcastUrl: '' });
                  setShowEmpresaForm(true);
                }}
                className="flex items-center px-4 py-2 bg-brand-blue text-white rounded-lg hover:bg-brand-blue-light"
              >
                <PlusIcon className="w-5 h-5 mr-2" />
                Nueva Empresa
              </button>
            </div>

            {showEmpresaForm && (
              <div className="bg-gray-50 p-6 rounded-lg mb-6">
                <h3 className="text-xl font-bold mb-4">
                  {editingEmpresa ? 'Editar Empresa' : 'Nueva Empresa'}
                </h3>
                <form onSubmit={editingEmpresa ? handleUpdateEmpresa : handleCreateEmpresa} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      ID de Empresa *
                    </label>
                    <input
                      type="text"
                      value={empresaForm.id}
                      onChange={(e) => setEmpresaForm({ ...empresaForm, id: e.target.value })}
                      required
                      disabled={!!editingEmpresa}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                      placeholder="1875374"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nombre *
                    </label>
                    <input
                      type="text"
                      value={empresaForm.nombre}
                      onChange={(e) => setEmpresaForm({ ...empresaForm, nombre: e.target.value })}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                      placeholder="Nombre de la empresa"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Teléfono de Emergencia
                    </label>
                    <input
                      type="text"
                      value={empresaForm.emergencyPhoneNumber}
                      onChange={(e) => setEmpresaForm({ ...empresaForm, emergencyPhoneNumber: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                      placeholder="5552013181"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      URL Spotify Podcast
                    </label>
                    <input
                      type="url"
                      value={empresaForm.spotifyPodcastUrl}
                      onChange={(e) => setEmpresaForm({ ...empresaForm, spotifyPodcastUrl: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                      placeholder="https://..."
                    />
                  </div>
                  <div className="flex space-x-2">
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-6 py-2 bg-brand-blue text-white rounded-lg hover:bg-brand-blue-light disabled:bg-gray-400"
                    >
                      {loading ? 'Guardando...' : editingEmpresa ? 'Actualizar' : 'Crear'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowEmpresaForm(false);
                        setEditingEmpresa(null);
                      }}
                      className="px-6 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              </div>
            )}

            {loading && !showEmpresaForm ? (
              <p className="text-center py-8">Cargando empresas...</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full bg-white border border-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nombre</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Teléfono</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {empresas.map((empresa) => (
                      <tr key={empresa.id}>
                        <td className="px-4 py-3 text-sm">{empresa.id}</td>
                        <td className="px-4 py-3 text-sm">{empresa.nombre || empresa.name}</td>
                        <td className="px-4 py-3 text-sm">{empresa.emergencyPhoneNumber || empresa.telefono_emergencia || '-'}</td>
                        <td className="px-4 py-3 text-sm">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => openEditEmpresa(empresa)}
                              className="text-blue-600 hover:text-blue-800"
                              title="Editar"
                            >
                              <PencilIcon className="w-5 h-5" />
                            </button>
                            <button
                              onClick={() => handleDeleteEmpresa(empresa.id)}
                              className="text-red-600 hover:text-red-800"
                              title="Eliminar"
                            >
                              <TrashIcon className="w-5 h-5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {empresas.length === 0 && (
                  <p className="text-center py-8 text-gray-500">No hay empresas registradas</p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Tab: Asegurados */}
        {activeTab === 'asegurados' && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-brand-blue-dark">Gestión de Asegurados</h2>
              <button
                onClick={() => {
                  setEditingAsegurado(null);
                  setAseguradoForm({
                    email: '',
                    password: '',
                    rfc: '',
                    companyid: '',
                    nombre: '',
                    apellidopaterno: '',
                    apellidomaterno: '',
                    parentesco: 'TITULAR',
                    sexo: 'M',
                    certificado: '',
                    fechanacimiento: '',
                    edad: '',
                  });
                  setDocumentFiles({
                    certificado: null,
                    condiciones: null,
                    endoso: null,
                  });
                  setEmpresaSearch('');
                  setShowEmpresaDropdown(false);
                  setShowAseguradoForm(true);
                }}
                className="flex items-center px-4 py-2 bg-brand-blue text-white rounded-lg hover:bg-brand-blue-light"
              >
                <PlusIcon className="w-5 h-5 mr-2" />
                Nuevo Asegurado
              </button>
            </div>

            {showAseguradoForm && (
              <div className="bg-gray-50 p-6 rounded-lg mb-6">
                <h3 className="text-xl font-bold mb-4">
                  {editingAsegurado ? 'Editar Asegurado' : 'Nuevo Asegurado'}
                </h3>
                <form onSubmit={handleCreateAsegurado} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Email *
                      </label>
                      <input
                        type="email"
                        value={aseguradoForm.email}
                        onChange={(e) => setAseguradoForm({ ...aseguradoForm, email: e.target.value })}
                        required
                        disabled={!!editingAsegurado}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent disabled:bg-gray-100"
                        placeholder="usuario@ejemplo.com"
                      />
                    </div>
                    {!editingAsegurado && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Contraseña {aseguradoForm.parentesco === 'TITULAR' && '*'}
                        </label>
                        <input
                          type="password"
                          value={aseguradoForm.password}
                          onChange={(e) => setAseguradoForm({ ...aseguradoForm, password: e.target.value })}
                          required={aseguradoForm.parentesco === 'TITULAR'}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                          placeholder="Solo para TITULARES"
                        />
                      </div>
                    )}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        RFC
                      </label>
                      <input
                        type="text"
                        value={aseguradoForm.rfc}
                        onChange={(e) => setAseguradoForm({ ...aseguradoForm, rfc: e.target.value.toUpperCase() })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                        placeholder="RFC123456789"
                        maxLength={13}
                      />
                    </div>
                    <div className="relative">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Empresa *
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          value={empresaSearch}
                          onChange={(e) => {
                            setEmpresaSearch(e.target.value);
                            setShowEmpresaDropdown(true);
                            // Si el usuario escribe directamente un ID, actualizar el form
                            if (e.target.value && !e.target.value.includes(' - ')) {
                              const matchingEmpresa = empresas.find(emp => 
                                emp.id === e.target.value || 
                                (emp.nombre || emp.name || '').toLowerCase() === e.target.value.toLowerCase()
                              );
                              if (matchingEmpresa) {
                                setAseguradoForm({ ...aseguradoForm, companyid: matchingEmpresa.id });
                              } else {
                                setAseguradoForm({ ...aseguradoForm, companyid: e.target.value });
                              }
                            }
                          }}
                          onFocus={() => setShowEmpresaDropdown(true)}
                          onBlur={() => {
                            // Delay para permitir click en opciones
                            setTimeout(() => setShowEmpresaDropdown(false), 200);
                          }}
                          required
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                          placeholder="Buscar por ID o nombre..."
                        />
                        {showEmpresaDropdown && filteredEmpresas.length > 0 && (
                          <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-auto">
                            {filteredEmpresas.map((empresa) => (
                              <button
                                key={empresa.id}
                                type="button"
                                onClick={() => {
                                  setEmpresaSearch(`${empresa.id} - ${empresa.nombre || empresa.name || empresa.id}`);
                                  setAseguradoForm({ ...aseguradoForm, companyid: empresa.id });
                                  setShowEmpresaDropdown(false);
                                }}
                                className="w-full text-left px-4 py-2 hover:bg-brand-blue hover:text-white transition-colors"
                              >
                                <div className="font-semibold">{empresa.id}</div>
                                <div className="text-sm text-gray-600">{empresa.nombre || empresa.name || 'Sin nombre'}</div>
                              </button>
                            ))}
                          </div>
                        )}
                        {showEmpresaDropdown && empresaSearch.trim() !== '' && filteredEmpresas.length === 0 && (
                          <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg p-4 text-sm text-gray-500">
                            No se encontraron empresas
                          </div>
                        )}
                      </div>
                      {aseguradoForm.companyid && (
                        <p className="text-xs text-gray-500 mt-1">
                          ID seleccionado: <strong>{aseguradoForm.companyid}</strong>
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Nombre *
                      </label>
                      <input
                        type="text"
                        value={aseguradoForm.nombre}
                        onChange={(e) => setAseguradoForm({ ...aseguradoForm, nombre: e.target.value })}
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                        placeholder="Nombre"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Apellido Paterno *
                      </label>
                      <input
                        type="text"
                        value={aseguradoForm.apellidopaterno}
                        onChange={(e) => setAseguradoForm({ ...aseguradoForm, apellidopaterno: e.target.value })}
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                        placeholder="Apellido Paterno"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Apellido Materno
                      </label>
                      <input
                        type="text"
                        value={aseguradoForm.apellidomaterno}
                        onChange={(e) => setAseguradoForm({ ...aseguradoForm, apellidomaterno: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                        placeholder="Apellido Materno"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Parentesco *
                      </label>
                      <select
                        value={aseguradoForm.parentesco}
                        onChange={(e) => setAseguradoForm({ ...aseguradoForm, parentesco: e.target.value as 'TITULAR' | 'CONYUGE' | 'HIJO(A)' })}
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                      >
                        <option value="TITULAR">TITULAR</option>
                        <option value="CONYUGE">CONYUGE</option>
                        <option value="HIJO(A)">HIJO(A)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Sexo *
                      </label>
                      <select
                        value={aseguradoForm.sexo}
                        onChange={(e) => setAseguradoForm({ ...aseguradoForm, sexo: e.target.value as 'M' | 'F' })}
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                      >
                        <option value="M">Masculino</option>
                        <option value="F">Femenino</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Certificado
                      </label>
                      <input
                        type="text"
                        value={aseguradoForm.certificado}
                        onChange={(e) => setAseguradoForm({ ...aseguradoForm, certificado: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                        placeholder="100"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Fecha de Nacimiento
                      </label>
                      <input
                        type="date"
                        value={aseguradoForm.fechanacimiento}
                        onChange={(e) => setAseguradoForm({ ...aseguradoForm, fechanacimiento: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Edad
                      </label>
                      <input
                        type="number"
                        value={aseguradoForm.edad}
                        onChange={(e) => setAseguradoForm({ ...aseguradoForm, edad: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent"
                        placeholder="50"
                        min="0"
                        max="120"
                      />
                    </div>
                  </div>
                  
                  {/* Sección de Documentos */}
                  {!editingAsegurado && (
                    <div className="border-t pt-4 mt-4">
                      <h4 className="text-lg font-semibold text-gray-800 mb-3">Documentos (Opcional)</h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Certificado PDF
                          </label>
                          <input
                            type="file"
                            accept=".pdf"
                            onChange={(e) => {
                              const file = e.target.files?.[0] || null;
                              setDocumentFiles({ ...documentFiles, certificado: file });
                            }}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent text-sm"
                          />
                          {documentFiles.certificado && (
                            <p className="text-xs text-green-600 mt-1">
                              ✓ {documentFiles.certificado.name}
                            </p>
                          )}
                          <p className="text-xs text-gray-500 mt-1">
                            Se guardará como: {aseguradoForm.companyid && aseguradoForm.certificado 
                              ? `${aseguradoForm.companyid}/${aseguradoForm.certificado}/certificado_${formatName(`${aseguradoForm.nombre} ${aseguradoForm.apellidopaterno} ${aseguradoForm.apellidomaterno}`)}.pdf`
                              : 'companyId/certNum/certificado_NOMBRE.pdf'}
                          </p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Condiciones Generales PDF
                          </label>
                          <input
                            type="file"
                            accept=".pdf"
                            onChange={(e) => {
                              const file = e.target.files?.[0] || null;
                              setDocumentFiles({ ...documentFiles, condiciones: file });
                            }}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent text-sm"
                          />
                          {documentFiles.condiciones && (
                            <p className="text-xs text-green-600 mt-1">
                              ✓ {documentFiles.condiciones.name}
                            </p>
                          )}
                          <p className="text-xs text-gray-500 mt-1">
                            Se guardará como: {aseguradoForm.companyid 
                              ? `${aseguradoForm.companyid}/condiciones_generales.pdf`
                              : 'companyId/condiciones_generales.pdf'}
                          </p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Endoso PDF
                          </label>
                          <input
                            type="file"
                            accept=".pdf"
                            onChange={(e) => {
                              const file = e.target.files?.[0] || null;
                              setDocumentFiles({ ...documentFiles, endoso: file });
                            }}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-accent focus:border-brand-accent text-sm"
                          />
                          {documentFiles.endoso && (
                            <p className="text-xs text-green-600 mt-1">
                              ✓ {documentFiles.endoso.name}
                            </p>
                          )}
                          <p className="text-xs text-gray-500 mt-1">
                            Se guardará como: {aseguradoForm.companyid 
                              ? `${aseguradoForm.companyid}/endoso.pdf`
                              : 'companyId/endoso.pdf'}
                          </p>
                        </div>
                      </div>
                      <p className="text-xs text-gray-500 mt-2">
                        <strong>Nota:</strong> Los documentos se subirán automáticamente al crear el asegurado. 
                        El certificado es específico por asegurado, mientras que condiciones y endoso se comparten por empresa.
                      </p>
                    </div>
                  )}
                  
                  <div className="flex space-x-2">
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-6 py-2 bg-brand-blue text-white rounded-lg hover:bg-brand-blue-light disabled:bg-gray-400"
                    >
                      {loading ? 'Guardando...' : 'Crear Asegurado'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAseguradoForm(false);
                        setEditingAsegurado(null);
                      }}
                      className="px-6 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              </div>
            )}

            {loading && !showAseguradoForm ? (
              <p className="text-center py-8">Cargando asegurados...</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full bg-white border border-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nombre</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Parentesco</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Empresa</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Certificado</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {asegurados.map((asegurado) => (
                      <tr key={asegurado.id || asegurado.email || 'unknown'}>
                        <td className="px-4 py-3 text-sm">{asegurado.email || '-'}</td>
                        <td className="px-4 py-3 text-sm">
                          {`${asegurado.Nombre || ''} ${asegurado.ApellidoPaterno || ''} ${asegurado.ApellidoMaterno || ''}`.trim()}
                        </td>
                        <td className="px-4 py-3 text-sm">{asegurado.Parentesco || '-'}</td>
                        <td className="px-4 py-3 text-sm">{asegurado.companyId || '-'}</td>
                        <td className="px-4 py-3 text-sm">{asegurado.Certificado || '-'}</td>
                        <td className="px-4 py-3 text-sm">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => openEditAsegurado(asegurado)}
                              className="text-blue-600 hover:text-blue-800"
                              title="Editar"
                            >
                              <PencilIcon className="w-5 h-5" />
                            </button>
                            <button
                              onClick={() => handleDeleteAsegurado(asegurado.id || asegurado.email || '', asegurado.email)}
                              className="text-red-600 hover:text-red-800"
                              title="Eliminar"
                            >
                              <TrashIcon className="w-5 h-5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {asegurados.length === 0 && (
                  <p className="text-center py-8 text-gray-500">No hay asegurados registrados</p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default SuperAdminPage;

