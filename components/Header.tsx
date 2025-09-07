
import React from 'react';

export const Header: React.FC = () => (
  <header className="bg-gray-800/30 backdrop-blur-sm border-b border-gray-700 sticky top-0 z-10">
    <div className="container mx-auto px-4 py-4 md:px-8">
      <h1 className="text-2xl md:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-500">
        Multiversal Pictures
      </h1>
      <p className="text-sm text-gray-400 mt-1">
        Explore alternate versions of yourself across the globe.
      </p>
    </div>
  </header>
);
