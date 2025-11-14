
import React from 'react';
import type { Page } from '../types';
import { ArrowLeftIcon, ChatBubbleLeftRightIcon, ShareIcon } from '../components/Icons';

interface InsuranceQuotePageProps {
  onNavigate: (page: Page) => void;
}

const InsuranceQuotePage: React.FC<InsuranceQuotePageProps> = ({ onNavigate }) => {
    
  const WHATSAPP_NUMBER = '5215512345678'; // Reemplazar con el número de WhatsApp real
  const CONTACT_INFO = `910 Seguros\nAsesoría Profesional\nTeléfono: 55-1234-5678\nWeb: www.910seguros.com`;


  const handleWhatsAppRedirect = (message: string) => {
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Contacto de 910 Seguros',
          text: `Te comparto el contacto de mi asesor de seguros de 910:\n\n${CONTACT_INFO}`,
        });
      } catch (error) {
        console.error('Error al compartir:', error);
      }
    } else {
      // Fallback for browsers that don't support Web Share API
      const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`Te comparto el contacto de mi asesor de seguros de 910:\n\n${CONTACT_INFO}`)}`;
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="container mx-auto max-w-2xl">
      <button onClick={() => onNavigate('dashboard')} className="flex items-center text-sm text-brand-blue hover:underline mb-4">
        <ArrowLeftIcon className="w-4 h-4 mr-1" />
        Volver al Inicio
      </button>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-brand-blue-dark mb-4 text-center">Contacta a 910 Seguros</h2>
        <p className="text-gray-600 mb-8 text-center">
          Inicia una conversación para cotizar un nuevo seguro o comparte nuestro contacto con un referido.
        </p>

        <div className="space-y-4">
            <button 
                onClick={() => handleWhatsAppRedirect('Hola, me gustaría recibir asesoría sobre un seguro.')}
                className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-6 rounded-lg transition-colors flex items-center justify-center space-x-3 text-lg"
            >
                <ChatBubbleLeftRightIcon className="w-6 h-6"/>
                <span>Contactar Asesor</span>
            </button>
            <button 
                onClick={handleShare}
                className="w-full bg-brand-accent hover:bg-blue-500 text-white font-bold py-3 px-6 rounded-lg transition-colors flex items-center justify-center space-x-3 text-lg"
            >
                <ShareIcon className="w-6 h-6"/>
                <span>Compartir Contacto</span>
            </button>
        </div>
      </div>
    </div>
  );
};

export default InsuranceQuotePage;