import React, { useState, useEffect } from 'react';
import { FileUp, Sliders, Trash2 } from 'lucide-react';

function GeoTiffUploader({ onFileSelect, onOpacityChange, tiffBlob, onRemoveTiff, tiffInputRef }) {
  const [fileName, setFileName] = useState('No file selected.');
  const [opacity, setOpacity] = useState(100);
  const [tempOpacity, setTempOpacity] = useState(100);

  useEffect(() => {
    if (tiffBlob) {
      setFileName(tiffBlob.name);
    } else {
      setFileName('No file selected.');
    }
  }, [tiffBlob]);

  const handleFileChange = (event) => {
    const file = event.target.files && event.target.files.length > 0 ? event.target.files[0] : null;
    if (file) {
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
          Select a file
        </label>
        <input
          id="file-upload"
          ref={tiffInputRef}
          type="file"
          accept=".tif,.tiff"
          onChange={handleFileChange}
          className="hidden"
        />
        <p className="text-sm text-neutral-400 mt-2 truncate" title={fileName}>{fileName}</p>
      </div>

      {tiffBlob && (
        <>
          <div className="border-t border-neutral-700 pt-6">
            <h4 className="font-semibold text-neutral-100 mb-3 flex items-center gap-2">
              <Sliders size={18} />
              Transparency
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
            <button
              onClick={onRemoveTiff}
              className="w-full inline-flex items-center justify-center bg-red-600 text-white font-bold py-2 px-4 rounded-md cursor-pointer hover:bg-red-700 transition-colors"
            >
              <Trash2 size={16} className="mr-2" />
              Remove .tif image
            </button>
          </div>
        </>
      )}

      <div className="border-t border-neutral-700 pt-6">
        <h4 className="font-semibold text-neutral-100 mb-3 flex items-center gap-2">
          <FileUp size={18} />
          Upload Instructions
        </h4>
        <ul className="list-disc list-inside space-y-2 text-sm text-neutral-300">
          <li>Only <span className="font-semibold text-amber-400">.tif</span> or <span className="font-semibold text-amber-400">.tiff</span> files are supported.</li>
          <li>The file must be a georeferenced GeoTIFF.</li>
          <li>After selection, the map will automatically render the image.</li>
        </ul>
      </div>
    </div>
  );
}

export default GeoTiffUploader;