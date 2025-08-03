import React, { useState, useEffect } from 'react';
import GeoTiffUploader from './GeoTiffUploader';
import { UploadCloud, Settings, Terminal } from 'lucide-react';

type SidebarProps = {
  view: string | null;
  onFileSelect: (file: File) => void;
  onOpacityChange: (opacity: number) => void;
};

const Sidebar = ({ view, onFileSelect, onOpacityChange }: SidebarProps) => {
  const [activeTab, setActiveTab] = useState('Input');

  useEffect(() => {
    if (view === 'uploader') {
      setActiveTab('Input');
    }
  }, [view]);

  const renderTabContent = () => {
    switch (activeTab) {
      case 'Input':
        if (view === 'uploader') {
          return <GeoTiffUploader onFileSelect={onFileSelect} onOpacityChange={onOpacityChange} />;
        }
        return (
          <div className="text-center text-neutral-400 p-8">
            <p>Utilize o menu <span className="font-semibold text-neutral-200">DATA &gt; Open .tif image</span> para começar.</p>
          </div>
        );
      case 'Output':
        return <div className="text-neutral-400 p-4">Conteúdo da aba Output aqui...</div>;
      case 'Options':
        return <div className="text-neutral-400 p-4">Conteúdo da aba Options aqui...</div>;
      default:
        return null;
    }
  };

  const TabButton = ({ name, icon }: { name: string, icon: React.ReactNode }) => (
    <button
      onClick={() => setActiveTab(name)}
      className={`flex-1 flex items-center justify-center gap-2 p-3 text-sm font-medium border-b-2 transition-colors hover:border-amber-800 ${
        activeTab === name
          ? 'border-amber-500 text-amber-500'
          : 'border-transparent text-neutral-400 hover:text-neutral-200'
      }`}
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