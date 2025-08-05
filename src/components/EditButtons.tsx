import React from 'react';
import { Edit, Trash2, MapPin, Minus, Square, Move } from 'lucide-react';

type EditButtonsProps = {
  onEnterEditMode: () => void;
  onDeleteFeature: () => void;
  onDrawPoint: () => void;
  onDrawLine: () => void;
  onDrawPolygon: () => void;
  onEnableMoveMode: () => void;
  isEditing: boolean;
  isMoving: boolean;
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

const EditButtons = ({ 
    onEnterEditMode, 
    onDeleteFeature, 
    onDrawPoint, 
    onDrawLine, 
    onDrawPolygon, 
    onEnableMoveMode,
    isEditing,
    isMoving,
    hasSelection 
}: EditButtonsProps) => {
  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 bg-neutral-900 p-2 rounded-lg shadow-lg flex gap-2 border border-neutral-700">
      <ToolButton onClick={onDrawPoint} title="Desenhar Ponto">
        <MapPin size={20} />
      </ToolButton>
      <ToolButton onClick={onDrawLine} title="Desenhar Linha">
        <Minus size={20} />
      </ToolButton>
      <ToolButton onClick={onDrawPolygon} title="Desenhar Polígono">
        <Square size={20} />
      </ToolButton>
      <div className="border-l border-neutral-700 mx-2"></div>
      <ToolButton 
        onClick={onEnableMoveMode} 
        title={isMoving ? "Sair do modo de mover" : "Mover feição selecionada"}
        isActive={isMoving}
        disabled={!hasSelection}
      >
        <Move size={20} />
      </ToolButton>
      <ToolButton 
        onClick={onEnterEditMode} 
        title={isEditing ? "Sair do modo de edição" : "Editar vértices da feição"}
        isActive={isEditing}
        disabled={!hasSelection}
      >
        <Edit size={20} />
      </ToolButton>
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