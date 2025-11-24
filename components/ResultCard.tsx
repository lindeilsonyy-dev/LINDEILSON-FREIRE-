
import React from 'react';
import type { GeneratedImage } from '../types';
import { DownloadIcon } from './icons/DownloadIcon';
import { RedoIcon } from './icons/RedoIcon';
import { SpinnerIcon } from './icons/SpinnerIcon';

interface ResultCardProps {
  image: GeneratedImage;
  index: number;
  onRedo: (imageId: number, index: number) => void;
  isLoading: boolean;
}

const ResultCard: React.FC<ResultCardProps> = ({ image, index, onRedo, isLoading }) => {
  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = image.url;
    link.download = `${image.title.replace(/\s/g, '_')}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="group relative overflow-hidden rounded-xl shadow-lg border border-gray-200 bg-white">
      <div className="aspect-square w-full bg-gray-100 flex items-center justify-center">
        {isLoading ? (
          <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-10">
            <SpinnerIcon className="animate-spin h-8 w-8 text-indigo-600" />
          </div>
        ) : (
          <img src={image.url} alt={image.title} className="w-full h-full object-cover" />
        )}
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-sm text-gray-800 truncate">{image.title}</h3>
        <div className="mt-3 flex gap-2">
          <button
            onClick={handleDownload}
            className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
          >
            <DownloadIcon />
            Baixar
          </button>
          <button
            onClick={() => onRedo(image.id, index)}
            className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-indigo-600 bg-indigo-100 rounded-md hover:bg-indigo-200 transition-colors"
          >
            <RedoIcon />
            Refazer
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResultCard;
