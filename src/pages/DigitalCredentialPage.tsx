import React, { useState, useRef } from 'react';
import type { Page, UserProfile } from '../types';
import { ArrowLeftIcon, ShareIcon } from '../components/Icons';
import { toPng } from 'html-to-image';


interface DigitalCredentialPageProps {
  user: UserProfile;
  onNavigate: (page: Page) => void;
}

const DigitalCredentialPage: React.FC<DigitalCredentialPageProps> = ({ user, onNavigate }) => {
  const { titular, dependientes, companyName } = user;
  const [selectedMember, setSelectedMember] = useState(titular);
  const cardRef = useRef<HTMLDivElement>(null);

  const allMembers = [titular, ...dependientes];

  const handleShare = async () => {
    if (!cardRef.current) return;

    try {
        const dataUrl = await toPng(cardRef.current, { cacheBust: true, pixelRatio: 2 });
        const blob = await (await fetch(dataUrl)).blob();
        const file = new File([blob], 'credencial-digital.png', { type: 'image/png' });

        if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({
                title: 'Credencial Digital de Seguros',
                text: `Esta es mi credencial digital de ${companyName}.`,
                files: [file],
            });
        } else {
            // Fallback for browsers that don't support sharing files
            const a = document.createElement('a');
            a.href = dataUrl;
            a.download = 'credencial-digital.png';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            alert("Tu credencial ha sido descargada. La función de compartir no es compatible con tu navegador.");
        }
    } catch (error) {
        console.error('Error al compartir la credencial:', error);
        alert('No se pudo compartir o descargar la credencial.');
    }
  };


  return (
    <div className="container mx-auto max-w-2xl">
      <button onClick={() => onNavigate('dashboard')} className="flex items-center text-sm text-brand-blue hover:underline mb-4">
        <ArrowLeftIcon className="w-4 h-4 mr-1" />
        Volver al Inicio
      </button>

      <div ref={cardRef} className="bg-gradient-to-br from-brand-blue to-brand-blue-dark text-white rounded-xl shadow-2xl p-6 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full"></div>
        <div className="absolute -bottom-16 -left-10 w-40 h-40 bg-white/5 rounded-full"></div>
        
        <div className="relative z-10">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-2xl font-bold tracking-wider">{companyName || 'Seguro Colectivo'}</h2>
              <p className="text-sm opacity-80">Gastos Médicos Mayores</p>
            </div>
            <div className="font-mono text-xs text-center bg-white/20 px-2 py-1 rounded">
                ALLIANZ
            </div>
          </div>
          
          <div className="mb-6">
            <label htmlFor="member-select" className="block text-xs opacity-80 mb-1">Asegurado:</label>
            <select
              id="member-select"
              value={selectedMember['Nombre del Asegurado']}
              onChange={(e) => {
                const selected = allMembers.find(m => m['Nombre del Asegurado'] === e.target.value);
                if(selected) setSelectedMember(selected);
              }}
              className="w-full bg-transparent border-0 border-b-2 border-white/50 text-white text-sm font-semibold focus:ring-0 focus:border-white appearance-none"
            >
              {allMembers.map(member => (
                <option key={member['Nombre del Asegurado']} value={member['Nombre del Asegurado']} className="bg-brand-blue-dark text-white">
                  {member['Nombre del Asegurado']} ({member.Parentesco})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-4 text-sm">
            <div>
              <p className="opacity-80 text-[10px]">Póliza</p>
              <p className="font-semibold text-sm">{selectedMember['Num.Poliza']}</p>
            </div>
             <div>
              <p className="opacity-80 text-[10px]">Certificado</p>
              <p className="font-semibold text-sm">{selectedMember.Certificado}</p>
            </div>
             <div>
              <p className="opacity-80 text-[10px]">Parentesco</p>
              <p className="font-semibold text-sm">{selectedMember.Parentesco}</p>
            </div>
            <div>
              <p className="opacity-80 text-[10px]">Producto</p>
              <p className="font-semibold text-sm">{selectedMember.Producto}</p>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-white/20">
            <p className="block text-[10px] opacity-80 mb-2 font-bold tracking-wider uppercase">Miembros en la Póliza</p>
            <ul className="space-y-1">
                {allMembers.map((member, index) => (
                    <li key={index} className="text-xs font-medium">
                        - {member['Nombre del Asegurado']} ({member.Parentesco})
                    </li>
                ))}
            </ul>
        </div>
        </div>
      </div>

      <div className="mt-6 text-center">
        <button
          onClick={handleShare}
          className="inline-flex items-center justify-center bg-brand-accent hover:bg-blue-500 text-white font-bold py-3 px-6 rounded-lg transition-colors shadow-md"
        >
          <ShareIcon className="w-5 h-5 mr-2" />
          <span>Compartir Credencial</span>
        </button>
      </div>

       <div className="mt-8 bg-blue-50 border-l-4 border-brand-accent text-blue-800 p-4 rounded-r-lg text-left text-sm">
          <p className="font-bold">¿Cómo usar tu credencial?</p>
          <p>Presenta esta credencial en hospitales y con médicos de la red. Puedes compartirla o tomar una captura de pantalla para tenerla siempre a la mano.</p>
        </div>
    </div>
  );
};

export default DigitalCredentialPage;