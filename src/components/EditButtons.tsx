import React, { useState } from 'react';
import { Edit, Trash2, MapPin, Minus, Square, Move } from 'lucide-react';

type EditButtonsProps = {
  drawType: string;
  onDrawTypeChange: (type: string) => void;
  onDeleteFeature: () => void;
  onDrawPoint: () => void;
  onDrawLine: () => void;
  onDrawPolygon: () => void;
  hasSelection: boolean;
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

// Grupos de tipos atualizados para a nova lógica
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
    hasSelection 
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