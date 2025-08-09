import React, { useState, useEffect } from 'react';
import GeoTiffUploader from './GeoTiffUploader';
import ExportForm from './ExportForm';
import { UploadCloud, Settings, Terminal, Trash2, Clipboard, Maximize, X } from 'lucide-react';
import { toast } from 'react-toastify';
import CodeMirror from '@uiw/react-codemirror';
import { okaidia } from '@uiw/codemirror-theme-okaidia';
import { EditorView } from "@codemirror/view";

const FeatureEditor = ({ feature, onSave, onDelete }: { feature: GeoJSON.Feature, onSave: (feature: GeoJSON.Feature) => void, onDelete: () => void }) => {
  const [name, setName] = React.useState(feature.properties?.name || '');
  const [type, setType] = React.useState(feature.properties?.type || 'general');
  const [colorAttribute, setColorAttribute] = React.useState(feature.properties?.['color-attribute'] || '');
  const [dashInterval, setDashInterval] = React.useState(feature.properties?.['dash-interval'] || 0);
  const [prefix, setPrefix] = React.useState(feature.properties?.prefix || '');
  const [useNameAsPrefix, setUseNameAsPrefix] = React.useState(feature.properties?.['use-name-as-prefix'] || false);
  const [polygonType, setPolygonType] = React.useState(feature.properties?.['polygon-type'] || 'STATIC');
  const [polygonTypeValue, setPolygonTypeValue] = React.useState(feature.properties?.['polygon-type-value'] || '');
  const [fillColor, setFillColor] = React.useState(feature.properties?.['fill-color'] || '#000000');
  const [strokeWidth, setStrokeWidth] = React.useState(feature.properties?.['stroke-width'] || 1);
  const [strokeColor, setStrokeColor] = React.useState(feature.properties?.['stroke-color'] || '#000000');
  const [fillColorClear, setFillColorClear] = React.useState(feature.properties?.['fill-color-clear'] || false);

  // Variáveis para controlar a exibição dos campos
  const isPoint = feature.geometry.type === 'Point';
  const isLine = feature.geometry.type === 'LineString';
  const isPolygon = feature.geometry.type === 'Polygon';

  React.useEffect(() => {
    if (feature.properties) {
        setName(feature.properties.name || '');
        setType(feature.properties.type || 'general');
        setColorAttribute(feature.properties['color-attribute'] || '');
        setDashInterval(feature.properties['dash-interval'] || 0);
        setPrefix(feature.properties.prefix || '');
        setUseNameAsPrefix(feature.properties['use-name-as-prefix'] || false);
        setPolygonType(feature.properties['polygon-type'] || 'STATIC');
        setPolygonTypeValue(feature.properties['polygon-type-value'] || '');
        setFillColor(feature.properties['fill-color'] || '#000000');
        setStrokeWidth(feature.properties['stroke-width'] || 1);
        setStrokeColor(feature.properties['stroke-color'] || '#000000');
        setFillColorClear(feature.properties['fill-color-clear'] || false);
    }
  }, [feature]);

  const handleSave = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation(); 
    const updatedFeature = {
      ...feature,
      properties: { 
        ...feature.properties, 
        name,
        type,
        'color-attribute': colorAttribute,
        'dash-interval': dashInterval,
        prefix,
        'use-name-as-prefix': useNameAsPrefix,
        'polygon-type': polygonType,
        'polygon-type-value': polygonTypeValue,
        'fill-color': fillColor,
        'stroke-width': strokeWidth,
        'stroke-color': strokeColor,
        'fill-color-clear': fillColorClear
      }
    };
    onSave(updatedFeature);
    toast.success("Properties saved successfully!");
  };

  return (
    <div className="w-full space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-amber-500">Edit Feature</h3>
        <button onClick={onDelete} title="Delete Feature" className="p-2 text-red-500 hover:bg-neutral-700 rounded-md">
          <Trash2 size={18} />
        </button>
      </div>
      
      <div>
        <label htmlFor="feature-type" className="block font-semibold text-neutral-100 mb-2">Type</label>
        <select 
            id="feature-type" 
            value={type} 
            onChange={(e) => setType(e.target.value)} 
            className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"
        >
            <optgroup label="General">
                <option value="general">General data</option>
            </optgroup>
            
            {isPoint && (
              <optgroup label="Point">
                  <option value="apt">Airports (.apt)</option>
                  <option value="elev">Elevation Data (.elev)</option>
                  <option value="fix">Navigation Fixes (.fix)</option>
                  <option value="ndb">NDB Navaids (.ndb)</option>
                  <option value="gts">Gates & Parking (.gts)</option>
                  <option value="txi">Taxiway Labels (.txi)</option>
                  <option value="vor">VOR Navaids (.vor)</option>
                  <option value="vfi">VFR Fixes (.vfi)</option>
              </optgroup>
            )}

            {isLine && (
              <optgroup label="Line">
                  <option value="rwy">Runways (.rwy)</option>
                  <option value="vrt">VFR Routes (.vrt)</option>
                  <option value="geo">Geographic Lines (.geo)</option>
              </optgroup>
            )}

            {isPolygon && (
              <optgroup label="Polygon">
                  <option value="airspace">Airspace (.airspace or .artcc)</option>
                  <option value="tfl">Static Polygons (.tfl)</option>
              </optgroup>
            )}

            {(isPoint || isLine) && (
              <optgroup label="Point and Line">
                  <option value="awh">High Altitude Airways (.awh)</option>
                  <option value="awl">Low Altitude Airways (.awl)</option>
                  <option value="mva">Minimum Vectoring Altitude (.mva)</option>
              </optgroup>
            )}

            {(isPoint || isLine) && (
              <optgroup label="Multipoint">
                  <option value="sid">Standard Departures (SID) (.sid)</option>
                  <option value="str">Standard Arrivals (STAR) (.str)</option>
              </optgroup>
            )}
        </select>
      </div>

      <div>
        <label htmlFor="feature-name" className="block font-semibold text-neutral-100 mb-2">Name</label>
        <input id="feature-name" type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/>
      </div>

      {isLine && (
        <div className="border-t border-neutral-700 pt-4 mt-4 space-y-4">
            <div>
                <label htmlFor="color-attribute" className="block font-semibold text-neutral-100 mb-2">Color Attribute</label>
                <select id="color-attribute" value={colorAttribute} onChange={(e) => setColorAttribute(e.target.value)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600">
                <option value="">""</option>
                <option>APRON</option> <option>BUILDING</option> <option>COAST</option> <option>DANGER</option> <option>PIER</option> <option>PROHIBIT</option> <option>RESTRICT</option> <option>RUNWAY</option> <option>STOPBAR</option> <option>TEXI_CENTER</option> <option>TAXIWAY</option>
                </select>
            </div>

            <div>
                <label htmlFor="dash-interval" className="block font-semibold text-neutral-100 mb-2">Dash Interval</label>
                <input id="dash-interval" type="number" value={dashInterval} onChange={(e) => setDashInterval(parseInt(e.target.value, 10) || 0)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/>
            </div>

            <div>
                <label htmlFor="prefix" className="block font-semibold text-neutral-100 mb-2">Prefix</label>
                <input id="prefix" type="text" value={prefix} onChange={(e) => setPrefix(e.target.value)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/>
            </div>

            <div className="flex items-center gap-2">
                <input id="use-name-as-prefix" type="checkbox" checked={useNameAsPrefix} onChange={(e) => setUseNameAsPrefix(e.target.checked)} className="form-checkbox h-5 w-5 rounded bg-neutral-800 text-amber-500 border-neutral-600 focus:ring-amber-500"/>
                <label htmlFor="use-name-as-prefix" className="text-neutral-100">Use name as prefix</label>
            </div>
        </div>
      )}

      {isPolygon && (
        <div className="border-t border-neutral-700 pt-4 mt-4 space-y-4">
            <div>
                <label htmlFor="polygon-type" className="block font-semibold text-neutral-100 mb-2">Polygon Type</label>
                <select id="polygon-type" value={polygonType} onChange={(e) => setPolygonType(e.target.value)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600">
                    <option value="">""</option>
                    <option value="STATIC">STATIC</option>
                    <option value="DYNAMIC">DYNAMIC</option>
                </select>
            </div>

            {polygonType === 'DYNAMIC' && (
                <div>
                    <label htmlFor="polygon-type-value" className="block font-semibold text-neutral-100 mb-2">Polygon Type Value</label>
                    <input id="polygon-type-value" type="text" value={polygonTypeValue} onChange={(e) => setPolygonTypeValue(e.target.value)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/>
                </div>
            )}

            <div>
                <label htmlFor="fill-color" className="block font-semibold text-neutral-100 mb-2">Fill Color</label>
                <div className="flex items-center gap-2">
                    <input id="fill-color-picker" type="color" value={fillColor} onChange={(e) => setFillColor(e.target.value)} className="w-1/4 h-10 p-1 rounded-md bg-neutral-800 cursor-pointer"/>
                    <input id="fill-color-text" type="text" value={fillColor} onChange={(e) => setFillColor(e.target.value)} className="w-3/4 p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/>
                </div>
            </div>

            <div>
                <label htmlFor="stroke-width" className="block font-semibold text-neutral-100 mb-2">Stroke Width</label>
                <input id="stroke-width" type="number" value={strokeWidth} onChange={(e) => setStrokeWidth(parseInt(e.target.value, 10) || 0)} className="w-full p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/>
            </div>

            <div>
                <label htmlFor="stroke-color" className="block font-semibold text-neutral-100 mb-2">Stroke Color</label>
                <div className="flex items-center gap-2">
                    <input id="stroke-color-picker" type="color" value={strokeColor} onChange={(e) => setStrokeColor(e.target.value)} className="w-1/4 h-10 p-1 rounded-md bg-neutral-800 cursor-pointer"/>
                    <input id="stroke-color-text" type="text" value={strokeColor} onChange={(e) => setStrokeColor(e.target.value)} className="w-3/4 p-2 rounded-md bg-neutral-800 text-white border border-neutral-600"/>
                </div>
            </div>

            <div className="flex items-center gap-2">
                <input id="fill-color-clear" type="checkbox" checked={fillColorClear} onChange={(e) => setFillColorClear(e.target.checked)} className="form-checkbox h-5 w-5 rounded bg-neutral-800 text-amber-500 border-neutral-600 focus:ring-amber-500"/>
                <label htmlFor="fill-color-clear" className="text-neutral-100">Fill Color Clear</label>
            </div>
        </div>
      )}
      
      <button 
        onClick={handleSave}
        className="w-full px-4 py-2 mt-4 text-sm font-medium text-white rounded-md bg-amber-600 hover:bg-amber-700 focus:outline-none"
      >
        Save Properties
      </button>
    </div>
  );
}

const OutputDisplay = ({ output, onOutputChange }: { output: string, onOutputChange: (value: string) => void }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleCopy = () => {
    if (output) {
      navigator.clipboard.writeText(output);
      toast.info("Copied to clipboard!");
    }
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
            setIsExpanded(false);
        }
    };

    if (isExpanded) {
        window.addEventListener('keydown', handleKeyDown);
    }

    return () => {
        window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isExpanded]);

  const codeEditorComponent = (
    <CodeMirror
        value={output}
        height="100%"
        theme={okaidia}
        extensions={[EditorView.theme({
            '&': {
                fontSize: '11px',
            }
        })]}
        onChange={(value) => onOutputChange(value)}
    />
  );

  return (
    <div className="w-full h-full flex flex-col space-y-4">
        <div className="flex justify-between items-center">
            <h3 className="text-lg font-bold text-amber-500">Export Result</h3>
            <div className="flex items-center gap-2">
                <button
                    onClick={handleCopy}
                    title="Copy to Clipboard"
                    className="flex items-center gap-2 px-3 py-1 text-sm rounded-md bg-neutral-700 hover:bg-neutral-600 text-neutral-300"
                >
                    <Clipboard size={14} />
                    Copy
                </button>
                <button
                    onClick={() => setIsExpanded(true)}
                    title="Expand Editor"
                    className="flex items-center gap-2 px-3 py-1 text-sm rounded-md bg-neutral-700 hover:bg-neutral-600 text-neutral-300"
                >
                    <Maximize size={14} />
                    Expand
                </button>
            </div>
        </div>
        <div className="flex-1 rounded-md overflow-hidden border border-neutral-700">
            {codeEditorComponent}
        </div>

        {isExpanded && (
            <div className="fixed inset-0 bg-neutral-900 z-50 flex flex-col p-4 animate-fade-in">
                <div className="flex justify-between items-center mb-2 flex-shrink-0">
                    <h3 className="text-lg font-bold text-amber-500">Expanded Editor</h3>
                    <button
                        onClick={() => setIsExpanded(false)}
                        className="p-2 rounded-full text-white hover:bg-neutral-700"
                        title="Close (Esc)"
                    >
                        <X size={24} />
                    </button>
                </div>
                <div className="flex-1 rounded-md overflow-hidden border border-neutral-700">
                    {codeEditorComponent}
                </div>
            </div>
        )}
    </div>
  );
};


type SidebarProps = {
  view: string | null;
  onFileSelect: (file: File) => void;
  onOpacityChange: (opacity: number) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedFeature: GeoJSON.Feature | null;
  onFeatureUpdate: (feature: GeoJSON.Feature) => void;
  onDeleteFeature: () => void;
  tiffBlob: Blob | null;
  onRemoveTiff: () => void;
  onExport: (formState: any) => void;
  exportOutput: string;
  onExportOutputChange: (value: string) => void;
  tiffInputRef: React.RefObject<HTMLInputElement>;
};

const Sidebar = ({ view, onFileSelect, onOpacityChange, activeTab, setActiveTab, selectedFeature, onFeatureUpdate, onDeleteFeature, tiffBlob, onRemoveTiff, onExport, exportOutput, onExportOutputChange, tiffInputRef }: SidebarProps) => {

  const renderTabContent = () => {
    switch (activeTab) {
      case 'Input':
        if (view === 'uploader') {
          return <GeoTiffUploader onFileSelect={onFileSelect} onOpacityChange={onOpacityChange} tiffBlob={tiffBlob} onRemoveTiff={onRemoveTiff} tiffInputRef={tiffInputRef} />;
        }
        if (view === 'export-form') {
          return <ExportForm onExport={onExport} />;
        }
        return (
          <div className="text-center text-neutral-400 p-8">
            <p>Use the menu <span className="font-semibold text-neutral-200">DATA &gt; Open .tif image</span> or <span className="font-semibold text-neutral-200">DATA &gt; Open KML file</span> to get started.</p>
          </div>
        );
      case 'Output':
        return <OutputDisplay output={exportOutput} onOutputChange={onExportOutputChange} />;
      case 'Options':
        if (selectedFeature) {
          return <FeatureEditor feature={selectedFeature} onSave={onFeatureUpdate} onDelete={onDeleteFeature} />;
        }
        return <div className="text-neutral-400 p-4">Select or draw a feature on the map to edit.</div>;
      default:
        return null;
    }
  };

  const TabButton = ({ name, icon }: { name: string, icon: React.ReactNode }) => (
    <button
      onClick={() => setActiveTab(name)}
      className={`flex-1 flex items-center justify-center gap-2 p-3 text-sm font-medium border-b-2 transition-colors hover:border-amber-800 ${ activeTab === name ? 'border-amber-500 text-amber-500' : 'border-transparent text-neutral-400 hover:text-neutral-200' }`}
    >
      {icon}
      {name}
    </button>
  );

  return (
    <aside className="w-96 flex flex-col border-r border-neutral-700 bg-neutral-900">
      <div className="flex border-b border-neutral-700">
        <TabButton name="Input" icon={<UploadCloud size={16} />} />
        <TabButton name="Output" icon={<Terminal size={16} />} />
        <TabButton name="Options" icon={<Settings size={16} />} />
      </div>
      <div className="flex-1 p-6 overflow-y-auto">
        {renderTabContent()}
      </div>
    </aside>
  );
};

export default Sidebar;