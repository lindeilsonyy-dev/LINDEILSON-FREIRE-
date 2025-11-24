import React, { useState, useCallback } from 'react';
import { generateMockup } from './services/geminiService';
import { MOCKUP_CATEGORIES } from './constants';
import type { GeneratedImage, MockupCategory } from './types';
import ImageUploader from './components/ImageUploader';
import ResultCard from './components/ResultCard';
import { SpinnerIcon } from './components/icons/SpinnerIcon';
import { SparklesIcon } from './components/icons/SparklesIcon';

const App: React.FC = () => {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<MockupCategory>(MOCKUP_CATEGORIES[0]);
  const [promptText, setPromptText] = useState<string>('');
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [individualLoading, setIndividualLoading] = useState<Set<number>>(new Set());

  const handleImageUpload = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      setUploadedImage(reader.result as string);
    };
    reader.readAsDataURL(file);
    setGeneratedImages([]);
    setError(null);
  };

  const handleGenerateMockups = useCallback(async () => {
    if (!uploadedImage) {
      setError('Por favor, faça upload de uma imagem primeiro.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImages([]);

    try {
      const imagePromises = Array.from({ length: 4 }).map(() => 
        generateMockup(uploadedImage, selectedCategory.name, promptText)
      );
      
      const results = await Promise.all(imagePromises);
      
      const newImages: GeneratedImage[] = results.map((url, index) => ({
        id: Date.now() + index,
        url,
        title: `Mockup ${index + 1} - ${selectedCategory.name}`,
      }));
      setGeneratedImages(newImages);

    } catch (err) {
      console.error(err);
      setError('Ocorreu um erro ao gerar os mockups. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  }, [uploadedImage, selectedCategory, promptText]);

  const handleRedoMockup = useCallback(async (imageId: number, index: number) => {
    if (!uploadedImage) return;

    setIndividualLoading(prev => new Set(prev).add(imageId));
    setError(null);

    try {
      const newImageUrl = await generateMockup(uploadedImage, selectedCategory.name, promptText);
      setGeneratedImages(prevImages => 
        prevImages.map(img => 
          img.id === imageId ? { ...img, url: newImageUrl } : img
        )
      );
    } catch (err) {
      console.error(err);
      setError(`Falha ao refazer o Mockup ${index + 1}. Tente novamente.`);
    } finally {
      setIndividualLoading(prev => {
        const newSet = new Set(prev);
        newSet.delete(imageId);
        return newSet;
      });
    }
  }, [uploadedImage, selectedCategory, promptText]);

  const canGenerate = uploadedImage && !isLoading;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <main className="w-full max-w-6xl mx-auto">
        <header className="text-center mb-10">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-800 tracking-tight">
            GARADOR MOCKUPS LINDEILSON FREIRE
          </h1>
          <p className="mt-3 text-lg text-gray-600 max-w-2xl mx-auto">
            Transforme suas imagens em mockups profissionais com um único clique.
          </p>
        </header>

        <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg border border-gray-200 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
              <h2 className="text-lg font-semibold text-gray-700 mb-2">1. Faça o upload da sua imagem</h2>
              <p className="text-sm text-gray-500 mb-4">A imagem deve ser .PNG com fundo transparente para melhores resultados.</p>
              <ImageUploader onImageUpload={handleImageUpload} uploadedImage={uploadedImage} />
            </div>

            <div className="lg:col-span-2">
              <div>
                <h2 className="text-lg font-semibold text-gray-700 mb-2">2. Escolha uma categoria</h2>
                <p className="text-sm text-gray-500 mb-4">Selecione o contexto onde sua imagem será aplicada.</p>
                <div className="flex flex-wrap gap-2">
                  {MOCKUP_CATEGORIES.map(category => (
                    <button
                      key={category.id}
                      onClick={() => setSelectedCategory(category)}
                      className={`px-4 py-2 text-sm font-medium rounded-full transition-all duration-200 ${
                        selectedCategory.id === category.id
                          ? 'bg-indigo-600 text-white shadow-md'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {category.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-8">
                <h2 className="text-lg font-semibold text-gray-700 mb-2">3. Descreva o estilo (Opcional)</h2>
                <p className="text-sm text-gray-500 mb-4">Ex: "minimalista em fundo claro", "realista em ambiente externo".</p>
                <input
                  type="text"
                  value={promptText}
                  onChange={(e) => setPromptText(e.target.value)}
                  placeholder="Descreva o estilo desejado..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
                />
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-gray-200 pt-6">
            <button
              onClick={handleGenerateMockups}
              disabled={!canGenerate}
              className="w-full flex items-center justify-center gap-3 bg-indigo-600 text-white font-bold py-4 px-6 rounded-lg shadow-lg hover:bg-indigo-700 transition-transform transform hover:scale-105 disabled:bg-gray-400 disabled:cursor-not-allowed disabled:scale-100"
            >
              {isLoading ? (
                <>
                  <SpinnerIcon className="animate-spin h-5 w-5" />
                  <span>Gerando...</span>
                </>
              ) : (
                <>
                  <SparklesIcon />
                  <span>Gerar 4 Mockups</span>
                </>
              )}
            </button>
          </div>
        </div>

        {error && (
            <div className="mt-8 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative" role="alert">
                <strong className="font-bold">Oops! </strong>
                <span className="block sm:inline">{error}</span>
            </div>
        )}


        {isLoading && (
            <div className="text-center py-12">
                <SpinnerIcon className="animate-spin h-12 w-12 mx-auto text-indigo-600" />
                <p className="mt-4 text-lg text-gray-600">Criando seus mockups... Isso pode levar um momento.</p>
            </div>
        )}

        {!isLoading && generatedImages.length === 0 && (
          <div className="text-center py-20 px-6 bg-white border-2 border-dashed border-gray-300 rounded-2xl mt-8">
            <h3 className="text-xl font-semibold text-gray-700">Seus mockups aparecerão aqui</h3>
            <p className="mt-2 text-gray-500">Siga os passos acima para começar a gerar suas imagens.</p>
          </div>
        )}

        {generatedImages.length > 0 && (
          <div className="mt-10">
            <h2 className="text-2xl font-bold text-center mb-6">Resultados Gerados</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {generatedImages.map((image, index) => (
                <ResultCard
                  key={image.id}
                  image={image}
                  index={index}
                  onRedo={handleRedoMockup}
                  isLoading={individualLoading.has(image.id)}
                />
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
