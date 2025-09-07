
import React from 'react';
import { GeneratedImageResult } from '../types';
import { Spinner } from './Spinner';

interface GeneratedImageProps {
  result: GeneratedImageResult;
}

export const GeneratedImage: React.FC<GeneratedImageProps> = ({ result }) => {
  const { ethnicity, imageUrl, status, error } = result;

  const renderContent = () => {
    switch (status) {
      case 'generating':
        return (
          <div className="flex flex-col items-center justify-center h-full">
            <Spinner />
            <p className="mt-4 text-sm text-gray-400">Generating image...</p>
          </div>
        );
      case 'success':
        return imageUrl ? (
          <img src={imageUrl} alt={`Generated portrait of a ${ethnicity} person`} className="w-full h-full object-cover" />
        ) : (
             <div className="flex flex-col items-center justify-center h-full text-center p-4">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
               <p className="mt-2 text-sm text-yellow-400">Image data is missing.</p>
             </div>
        );
      case 'error':
        return (
          <div className="flex flex-col items-center justify-center h-full text-center p-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            <p className="mt-2 font-semibold text-red-400">Generation Failed</p>
            <p className="mt-1 text-xs text-gray-400">{error}</p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="bg-gray-800 rounded-lg overflow-hidden shadow-lg border border-gray-700">
      <div className="aspect-square w-full flex items-center justify-center">
        {renderContent()}
      </div>
      <div className="bg-gray-800/50 p-3">
        <h3 className="text-center font-semibold text-lg text-gray-200">{ethnicity}</h3>
      </div>
    </div>
  );
};
