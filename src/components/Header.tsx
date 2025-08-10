import React from 'react';
import { ChevronDown, Maximize, Minimize } from 'lucide-react';

type HeaderProps = {
  onShowUploader: () => void;
  onProjectionChange: (projection: 'mercator' | 'globe') => void;
  activeProjection: 'mercator' | 'globe';
  onToggleFullscreen: () => void;
  isFullScreen: boolean;
  onKmlFileSelect: (file: File) => void;
  onClearWorkspace: () => void;
  onShowExportForm: () => void;
  kmlInputRef: React.RefObject<HTMLInputElement>;
  importInputRef: React.RefObject<HTMLInputElement>;
  onImportFiles: (files: FileList | null) => void;
};

const DropdownItem = ({ children, onClick, shortcut }: { children: React.ReactNode, onClick?: () => void, shortcut?: string }) => (
  <button 
    onClick={onClick} 
    className="w-full text-left flex justify-between items-center px-4 py-2 text-sm text-neutral-300 hover:bg-neutral-700 hover:text-white"
  >
    <span>{children}</span>
    {shortcut && <span className="text-xs text-neutral-500">{shortcut}</span>}
  </button>
);

const Dropdown = ({ title, children }: { title: string, children: React.ReactNode }) => {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <div 
      className="relative"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <button className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-neutral-300 rounded-md hover:bg-neutral-700 focus:outline-none">
        <span>{title}</span>
        <ChevronDown size={16} />
      </button>
      {isOpen && (
        <div className="absolute left-0 mt-0 w-48 bg-neutral-800 border border-neutral-700 rounded-md shadow-lg z-20">
          <div className="py-1">
            {children}
          </div>
        </div>
      )}
    </div>
  );
};


function Header({ 
  onShowUploader, 
  onProjectionChange, 
  activeProjection, 
  onToggleFullscreen, 
  isFullScreen, 
  onKmlFileSelect, 
  onClearWorkspace, 
  onShowExportForm, 
  kmlInputRef,
  importInputRef,
  onImportFiles
}: HeaderProps) {
  
  const handleKmlFileButtonClick = () => {
    kmlInputRef.current?.click();
  };

  const handleImportButtonClick = () => {
    importInputRef.current?.click();
  };
  
  const handleKmlFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onKmlFileSelect(e.target.files[0]);
      e.target.value = '';
    }
  };

  const handleImportFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      onImportFiles(e.target.files);
      e.target.value = '';
    }
  };

  const fileExtensions = ".ap,.apt,.airspace,.awh,.awl,.elev,.fix,.geo,.gts,.hold,.mva,.ndb,.rw,.rwy,.sid,.str,.tfl,.txi,.vfi,.vor,.vrt,.artcc,.acchigh,.acclow";

  return (
    <header className="flex h-14 items-center justify-between bg-neutral-900 text-white px-4 shadow-md shrink-0 z-10">
      <nav className="flex items-center gap-2">
        <Dropdown title="DATA">
          <DropdownItem onClick={handleImportButtonClick} shortcut="Ctrl+I">Import</DropdownItem>
          <DropdownItem onClick={handleKmlFileButtonClick} shortcut="Ctrl+K">Open .kml file</DropdownItem>
          <DropdownItem onClick={onShowUploader} shortcut="Ctrl+B">Open .tif image</DropdownItem>
          <DropdownItem onClick={onShowExportForm} shortcut="Ctrl+E">Export</DropdownItem>
          <DropdownItem onClick={onClearWorkspace} shortcut="Ctrl+C">Clear workspace</DropdownItem>
        </Dropdown>
        <Dropdown title="EDIT">
          <DropdownItem>Edit 1</DropdownItem>
          <DropdownItem>Edit 2</DropdownItem>
        </Dropdown>
        <Dropdown title="TOOLS">
          <DropdownItem>Tool 1</DropdownItem>
          <DropdownItem>Tool 2</DropdownItem>
        </Dropdown>
        <Dropdown title="HELP">
          <DropdownItem>User guide</DropdownItem>
          <DropdownItem>Submit feedback</DropdownItem>
          <DropdownItem>About</DropdownItem>
        </Dropdown>
      </nav>

      <div className="flex items-center gap-2">
        <button
          onClick={() => onProjectionChange('globe')}
          className={`px-3 py-1.5 text-sm font-medium rounded-md focus:outline-none transition-colors ${activeProjection === 'globe' ? 'bg-amber-600 text-white hover:bg-amber-700' : 'bg-neutral-700 text-neutral-300 hover:bg-neutral-600'}`}
        >
          3D
        </button>
        <button
          onClick={() => onProjectionChange('mercator')}
          className={`px-3 py-1.5 text-sm font-medium rounded-md focus:outline-none transition-colors ${activeProjection === 'mercator' ? 'bg-amber-600 text-white hover:bg-amber-700' : 'bg-neutral-700 text-neutral-300 hover:bg-neutral-600'}`}
        >
          2D
        </button>
        <button 
          onClick={onToggleFullscreen} 
          className="p-2 text-neutral-300 rounded-full hover:bg-neutral-700" 
          title={isFullScreen ? "Sair da tela cheia" : "Tela cheia"}
        >
          {isFullScreen ? <Minimize size={18} /> : <Maximize size={18} />}
        </button>
      </div>

      <input 
        type="file" 
        ref={kmlInputRef} 
        onChange={handleKmlFileChange} 
        accept=".kml"
        style={{ display: 'none' }} 
      />
      <input 
        type="file" 
        ref={importInputRef} 
        onChange={handleImportFileChange} 
        accept={fileExtensions}
        multiple
        style={{ display: 'none' }} 
      />
    </header>
  );
}

export default Header;