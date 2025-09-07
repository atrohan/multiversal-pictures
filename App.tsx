
import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ImageUploader } from './components/ImageUploader';
import { EthnicitySelector } from './components/EthnicitySelector';
import { Button } from './components/Button';
import { GeneratedImage } from './components/GeneratedImage';
import { generateEthnicVariation } from './services/geminiService';
import { OriginalImage, GeneratedImageResult, Ethnicity } from './types';
import { DEFAULT_ETHNICITIES } from './constants';

const App: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<OriginalImage | null>(null);
  const [selectedEthnicities, setSelectedEthnicities] = useState<Set<Ethnicity>>(new Set(DEFAULT_ETHNICITIES));
  const [generatedImages, setGeneratedImages] = useState<GeneratedImageResult[]>([]);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [globalError, setGlobalError] = useState<string | null>(null);

  const handleImageUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setOriginalImage({ file, dataUrl: e.target?.result as string });
      setGeneratedImages([]);
      setGlobalError(null);
    };
    reader.readAsDataURL(file);
  };

  const handleImageRemove = () => {
    setOriginalImage(null);
    setGeneratedImages([]);
  };

  const handleEthnicityChange = useCallback((ethnicity: Ethnicity, isSelected: boolean) => {
    setSelectedEthnicities(prev => {
      const newSet = new Set(prev);
      if (isSelected) {
        newSet.add(ethnicity);
      } else {
        newSet.delete(ethnicity);
      }
      return newSet;
    });
  }, []);

  const handleGenerate = async () => {
    if (!originalImage || selectedEthnicities.size === 0) {
      setGlobalError("Please upload an image and select at least one ethnicity.");
      return;
    }
    
    // Check for API key at the last moment
    if (!process.env.API_KEY) {
      setGlobalError("API Key is not configured. Please set the API_KEY environment variable.");
      setIsGenerating(false);
      return;
    }

    setIsGenerating(true);
    setGlobalError(null);

    const initialResults: GeneratedImageResult[] = Array.from(selectedEthnicities).map(ethnicity => ({
      id: `${ethnicity}-${Date.now()}`,
      ethnicity,
      imageUrl: null,
      status: 'generating'
    }));
    setGeneratedImages(initialResults);

    const promises = Array.from(selectedEthnicities).map(async (ethnicity) => {
      try {
        const imageUrl = await generateEthnicVariation(originalImage.dataUrl, ethnicity);
        return { ethnicity, imageUrl, status: 'success' as const };
      } catch (error) {
        console.error(`Failed to generate image for ${ethnicity}:`, error);
        return { ethnicity, imageUrl: null, status: 'error' as const, error: (error as Error).message };
      }
    });

    const results = await Promise.all(promises);

    setGeneratedImages(currentImages => {
      const newImages = [...currentImages];
      results.forEach(result => {
        const index = newImages.findIndex(img => img.ethnicity === result.ethnicity);
        if (index !== -1) {
          newImages[index].status = result.status;
          newImages[index].imageUrl = result.imageUrl;
          if (result.status === 'error') {
            newImages[index].error = result.error || 'An unknown error occurred.';
          }
        }
      });
      return newImages;
    });

    setIsGenerating(false);
  };

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto p-4 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Controls Column */}
          <div className="lg:col-span-4 bg-gray-800/50 p-6 rounded-2xl shadow-lg border border-gray-700 backdrop-blur-sm flex flex-col gap-6 h-fit">
            <ImageUploader onImageUpload={handleImageUpload} onImageRemove={handleImageRemove} originalImage={originalImage?.dataUrl ?? null} />
            {originalImage && (
              <>
                <EthnicitySelector selectedEthnicities={selectedEthnicities} onEthnicityChange={handleEthnicityChange} />
                <Button onClick={handleGenerate} disabled={isGenerating || !originalImage || selectedEthnicities.size === 0}>
                  {isGenerating ? 'Generating...' : 'Generate Images'}
                </Button>
              </>
            )}
          </div>

          {/* Results Column */}
          <div className="lg:col-span-8">
             {globalError && <div className="bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-lg mb-6 text-center">{globalError}</div>}

            {generatedImages.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {generatedImages.map(result => (
                  <GeneratedImage key={result.id} result={result} />
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-center h-full min-h-[50vh] bg-gray-800/30 rounded-2xl border-2 border-dashed border-gray-700">
                <div className="text-center text-gray-500">
                  <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                  <h3 className="mt-2 text-sm font-medium">Generated images will appear here</h3>
                  <p className="mt-1 text-sm">Upload a photo and click "Generate" to start.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default App;
