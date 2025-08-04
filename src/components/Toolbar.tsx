import React from 'react';
import { ZoomIn, ZoomOut, Globe, Ruler } from 'lucide-react';

type ToolbarProps = {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
  onMeasure: () => void;
  isMeasuring: boolean;
};

const ToolButton = ({ children, onClick, title, isActive }: { children: React.ReactNode, onClick: () => void, title: string, isActive?: boolean }) => (
  <button
    onClick={onClick}
    title={title}
    className={`p-2 rounded-md focus:outline-none transition-colors ${
      isActive 
        ? 'bg-amber-500 text-white' 
        : 'text-neutral-400 hover:bg-neutral-700 hover:text-white'
    }`}
  >
    {children}
  </button>
);

const Toolbar = ({ onZoomIn, onZoomOut, onResetView, onMeasure, isMeasuring }: ToolbarProps) => {
  return (
    <aside className="w-16 flex flex-col items-center gap-2 border-l border-neutral-700 bg-neutral-900 p-2">
      <ToolButton onClick={onZoomIn} title="Aumentar Zoom">
        <ZoomIn size={22} />
      </ToolButton>
      <ToolButton onClick={onZoomOut} title="Diminuir Zoom">
        <ZoomOut size={22} />
      </ToolButton>
      <ToolButton onClick={onResetView} title="Vista Inicial">
        <Globe size={22} />
      </ToolButton>
      <ToolButton onClick={onMeasure} title="Medir Distância" isActive={isMeasuring}>
        <Ruler size={22} />
      </ToolButton>
    </aside>
  );
};

export default Toolbar;
