import React from 'react';
import type { StatusUpdate } from '../types';

interface TimelineProps {
  history: StatusUpdate[];
}

const Timeline: React.FC<TimelineProps> = ({ history }) => {
  return (
    <div className="mt-4">
      <h4 className="text-md font-semibold text-gray-700 mb-3">Historial del Trámite</h4>
      <ol className="relative border-l border-gray-200">
        {history.map((item, index) => (
          <li key={index} className="mb-6 ml-4">
            <div className="absolute w-3 h-3 bg-gray-400 rounded-full mt-1.5 -left-1.5 border border-white"></div>
            <time className="mb-1 text-sm font-normal leading-none text-gray-500">{item.date}</time>
            <h3 className="text-lg font-semibold text-gray-900">{item.status}</h3>
            <p className="text-base font-normal text-gray-600">{item.notes}</p>
          </li>
        ))}
      </ol>
    </div>
  );
};

export default Timeline;

