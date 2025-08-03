import React, { useState } from 'react';
import { FileUp, Sliders } from 'lucide-react';

function GeoTiffUploader({ onFileSelect, onOpacityChange }) {
  const [fileName, setFileName] = useState('Nenhum ficheiro selecionado.');
  const [opacity, setOpacity] = useState(100);
  const [tempOpacity, setTempOpacity] = useState(100);

  const handleFileChange = (event) => {
    const file = event.target.files && event.target.files.length > 0 ? event.target.files [0] : null;
    if (file) {
      setFileName(file.name);
      onFileSelect(file);
      setOpacity(100);
      setTempOpacity(100);
      onOpacityChange(100);
    }
  };

  const handleSliderChange = (event) => {
    setTempOpacity(parseInt(event.target.value, 10));
  };

  const handleSliderRelease = () => {
    setOpacity(tempOpacity);
    onOpacityChange(tempOpacity);
  };

  return (
    <div className="w-full space-y-8">
      <div>
        <label htmlFor="file-upload" className="w-full inline-block bg-amber-500 text-white text-center font-bold py-2 px-4 rounded-md cursor-pointer hover:bg-amber-600 transition-colors">
          Selecionar Ficheiro
        </label>
        <input
          id="file-upload"
          type="file"
          accept=".tif,.tiff"
          onChange={handleFileChange}
          className="hidden"
        />
        <p className="text-sm text-neutral-400 mt-2 truncate" title={fileName}>{fileName}</p>
      </div>

      {/* Slider de Transparência */}
      <div className="border-t border-neutral-700 pt-6">
        <h4 className="font-semibold text-neutral-100 mb-3 flex items-center gap-2">
          <Sliders size={18} />
          Transparência
        </h4>
        <div className="flex items-center gap-4">
          <input
            type="range"
            min="0"
            max="100"
            value={tempOpacity}
            onChange={handleSliderChange}
            onMouseUp={handleSliderRelease}
            className="w-full h-2 rounded-lg appearance-none cursor-pointer bg-neutral-700 accent-amber-500"
          />
          <span className="text-sm text-neutral-300 w-10 text-right">{opacity}%</span>
        </div>
      </div>

      <div className="border-t border-neutral-700 pt-6">
        <h4 className="font-semibold text-neutral-100 mb-3 flex items-center gap-2">
          <FileUp size={18} />
          Instruções de Upload
        </h4>
        <ul className="list-disc list-inside space-y-2 text-sm text-neutral-300">
          <li>Apenas ficheiros <span className="font-semibold text-amber-400">.tif</span> ou <span className="font-semibold text-amber-400">.tiff</span> são suportados.</li>
          <li>O ficheiro deve ser um GeoTIFF georreferenciado.</li>
          <li>Após a seleção, o mapa irá renderizar a imagem automaticamente.</li>
        </ul>
      </div>
    </div>
  );
}

export default GeoTiffUploader;