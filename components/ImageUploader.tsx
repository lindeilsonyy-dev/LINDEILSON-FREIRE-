
import React, { useRef } from 'react';
import { UploadIcon } from './icons/UploadIcon';

interface ImageUploaderProps {
  onImageUpload: (file: File) => void;
  uploadedImage: string | null;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, uploadedImage }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      if (file.type === 'image/png') {
        onImageUpload(file);
      } else {
        alert('Por favor, envie um arquivo PNG.');
      }
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (event.dataTransfer.files && event.dataTransfer.files[0]) {
        const file = event.dataTransfer.files[0];
        if (file.type === 'image/png') {
          onImageUpload(file);
        } else {
          alert('Por favor, envie um arquivo PNG.');
        }
      }
  };

  const handleDragOver = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <div>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/png"
        className="hidden"
        id="image-upload"
      />
      <label
        htmlFor="image-upload"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        className="cursor-pointer"
      >
        {uploadedImage ? (
          <img 
            src={uploadedImage} 
            alt="Preview" 
            className="w-full h-48 object-contain rounded-lg border-2 border-dashed border-gray-300 p-2"
          />
        ) : (
          <div className="w-full h-48 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg text-center p-4 hover:bg-gray-50 transition-colors">
            <UploadIcon />
            <p className="mt-2 text-sm font-semibold text-gray-600">
              Clique para fazer upload
            </p>
            <p className="text-xs text-gray-500">ou arraste e solte um arquivo .PNG</p>
          </div>
        )}
      </label>
      {uploadedImage && (
        <button
          onClick={() => fileInputRef.current?.click()}
          className="w-full mt-3 text-sm text-indigo-600 hover:text-indigo-800 font-medium"
        >
          Trocar Imagem
        </button>
      )}
    </div>
  );
};

export default ImageUploader;
