import { useEffect } from 'react';

type ShortcutHandlers = {
  onImport: () => void;
  onOpenKml: () => void;
  onOpenTif: () => void;
  onExport: () => void;
  onClear: () => void;
};

export const useKeyboardShortcuts = (handlers: ShortcutHandlers) => {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
        if (event.ctrlKey) {
            switch (event.key.toLowerCase()) {
                case 'k':
                    event.preventDefault();
                    handlers.onOpenKml();
                    break;
                case 'b':
                    event.preventDefault();
                    handlers.onOpenTif();
                    break;
                case 'e':
                    event.preventDefault();
                    handlers.onExport();
                    break;
                case 'c':
                    event.preventDefault();
                    handlers.onClear();
                    break;
                case 'i':
                    event.preventDefault();
                    handlers.onImport();
                    break;
            }
        }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
        window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handlers]);
};