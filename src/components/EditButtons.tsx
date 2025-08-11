import React, { useState } from 'react';
import { Trash2, MapPin, Minus, Square, Shapes, ChevronDown } from 'lucide-react';

type EditButtonsProps = {
  drawType: string;
  onDrawTypeChange: (type: string) => void;
  onDeleteFeature: () => void;
  onDrawPoint: () => void;
  onDrawLine: () => void;
  onDrawPolygon: () => void;
  hasSelection: boolean;
  onShowLabelGenerator: () => void;
};

const ToolButton = ({ children, onClick, title, isActive, disabled }: { children: React.ReactNode, onClick: () => void, title: string, isActive?: boolean, disabled?: boolean }) => (
  <button
    onClick={onClick}
    title={title}
    disabled={disabled}
    className={`p-2 rounded-md focus:outline-none transition-colors ${
      isActive 
        ? 'bg-amber-500 text-white' 
        : 'text-neutral-400 hover:bg-neutral-700 hover:text-white'
    } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
  >
    {children}
  </button>
);

const DropdownItem = ({ icon, text, onClick }: { icon: React.ReactNode, text: string, onClick: () => void }) => (
    <button
      onClick={onClick}
      className="w-full text-left flex items-center gap-3 px-4 py-2 text-sm text-neutral-300 hover:bg-neutral-700 hover:text-white"
    >
      {icon}
      <span>{text}</span>
    </button>
);

const ShapesDropdown = ({ onShowLabelGenerator }: { onShowLabelGenerator: () => void }) => {
  const [isOpen, setIsOpen] = useState(false);

  const shapeItems = [
    { text: "Label generator", icon: <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7V4h16v3"/><path d="M9 20h6"/><path d="M12 4v16"/></svg>, action: onShowLabelGenerator },
    { text: "Runway marks builder", icon: <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8L6 8"/><path d="M18 16L6 16"/></svg>, action: () => console.log("Runway marks builder clicked") },
    { text: "Line from start/end", icon: <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="21" x2="21" y2="3"/><circle cx="4.5" cy="19.5" r="1.5"/><circle cx="19.5" cy="4.5" r="1.5"/></svg>, action: () => console.log("Line from start/end clicked") },
    { text: "Arc from radius/radial", icon: <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.34 10.32a9 9 0 1 0-9.52 10.53"/><circle cx="12" cy="12" r="2"/></svg>, action: () => console.log("Arc from radius/radial clicked") },
    { text: "Arc from start/end", icon: <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 21a9 9 0 0 1 9-9 9 9 0 0 1 9 9"/><circle cx="4.5" cy="19.5" r="1.5"/><circle cx="19.5" cy="19.5" r="1.5"/></svg>, action: () => console.log("Arc from start/end clicked") },
    { text: "Procedure turn", icon: <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12h13a5 5 0 0 0 5-5V3"/><path d="m7 8 4 4-4 4"/></svg>, action: () => console.log("Procedure turn clicked") },
    { text: "Hold", icon: <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10z"/><path d="M12 12v8"/></svg>, action: () => console.log("Hold clicked") },
    { text: "Other shapes", icon: <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>, action: () => console.log("Other shapes clicked") }
  ];

  return (
    <div className="relative" onMouseLeave={() => setIsOpen(false)}>
      <button
        onMouseEnter={() => setIsOpen(true)}
        className="p-2 rounded-md focus:outline-none transition-colors text-neutral-400 hover:bg-neutral-700 hover:text-white flex items-center gap-1"
      >
        <Shapes size={20} />
        <ChevronDown size={16} />
      </button>
      {isOpen && (
        <div className="absolute left-0 mt-0 w-56 bg-neutral-800 border border-neutral-700 rounded-md shadow-lg z-20">
          <div className="py-1">
            {shapeItems.map(item => (
              <DropdownItem
                key={item.text}
                icon={item.icon}
                text={item.text}
                onClick={() => {
                  item.action();
                  setIsOpen(false);
                }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const pointTypes = ['apt', 'elev', 'fix', 'vor', 'ndb', 'gts', 'txi', 'vfi'];
const lineTypes = ['rwy', 'vrt', 'geo'];
const polygonTypes = ['tfl'];
const pointAndLineTypes = ['awh', 'awl', 'mva', 'airspace'];
const multipointTypes = ['sid', 'str'];

const EditButtons = ({ 
    drawType,
    onDrawTypeChange,
    onDeleteFeature, 
    onDrawPoint, 
    onDrawLine, 
    onDrawPolygon, 
    hasSelection,
    onShowLabelGenerator
}: EditButtonsProps) => {

  const isPointDisabled = lineTypes.includes(drawType) || polygonTypes.includes(drawType);
  const isLineDisabled = pointTypes.includes(drawType) || polygonTypes.includes(drawType);
  const isPolygonDisabled = pointTypes.includes(drawType) || lineTypes.includes(drawType) || pointAndLineTypes.includes(drawType) || multipointTypes.includes(drawType);

  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 bg-neutral-900 p-2 rounded-lg shadow-lg flex gap-2 border border-neutral-700 items-center">
      <select
        name="type"
        value={drawType}
        onChange={(e) => onDrawTypeChange(e.target.value)}
        className="bg-neutral-800 text-white text-sm rounded-md p-2 h-full focus:outline-none focus:ring-1 focus:ring-amber-500 border border-neutral-700"
      >
        <optgroup label="General">
          <option value="general">General data</option>
        </optgroup>
        <optgroup label="Point">
          <option value="apt">Airports (.apt)</option>
          <option value="elev">Elevation Data (.elev)</option>
          <option value="fix">Navigation Fixes (.fix)</option>
          <option value="vor">VOR Navaids (.vor)</option>
          <option value="ndb">NDB Navaids (.ndb)</option>
          <option value="gts">Gates & Parking (.gts)</option>
          <option value="txi">Taxiway Labels (.txi)</option>
          <option value="vfi">VFR Fixes (.vfi)</option>
        </optgroup>
        <optgroup label="Line">
          <option value="rwy">Runways (.rwy)</option>
          <option value="vrt">VFR Routes (.vrt)</option>
          <option value="geo">Geographic Lines (.geo)</option>
        </optgroup>
        <optgroup label="Polygon">
          <option value="tfl">Static Polygons (.tfl)</option>
        </optgroup>
        <optgroup label="Point and Line">
          <option value="awh">High Altitude Airways (.awh)</option>
          <option value="awl">Low Altitude Airways (.awl)</option>
          <option value="mva">Minimum Vectoring Altitude (.mva)</option>
          <option value="airspace">Airspace (.airspace or .artcc)</option>
        </optgroup>
        <optgroup label="Multipoint">
          <option value="sid">Standard Departures (SID) (.sid)</option>
          <option value="str">Standard Arrivals (STAR) (.str)</option>
        </optgroup>
      </select>

      <div className="border-l border-neutral-700 h-6 mx-1"></div>

      <ToolButton onClick={onDrawPoint} title="Desenhar Ponto" disabled={isPointDisabled}>
        <MapPin size={20} />
      </ToolButton>
      <ToolButton onClick={onDrawLine} title="Desenhar Linha" disabled={isLineDisabled}>
        <Minus size={20} />
      </ToolButton>
      <ToolButton onClick={onDrawPolygon} title="Desenhar Polígono" disabled={isPolygonDisabled}>
        <Square size={20} />
      </ToolButton>

      <ShapesDropdown onShowLabelGenerator={onShowLabelGenerator} />
      
      <div className="border-l border-neutral-700 h-6 mx-1"></div>
      <ToolButton 
        onClick={onDeleteFeature} 
        title="Excluir feição selecionada"
        disabled={!hasSelection}
      >
        <Trash2 size={20} />
      </ToolButton>
    </div>
  );
};

export default EditButtons;