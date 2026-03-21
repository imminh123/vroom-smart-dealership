import { createContext, useContext, useState, useCallback, ReactNode } from 'react';

export interface TextEdit {
  itemName: string;
  sku: string | null;
  originalText: string;
  newText: string;
}

interface TextEditContextValue {
  edits: TextEdit[];
  addEdit: (itemName: string, sku: string | null, originalText: string, newText: string) => void;
  clearEdits: () => void;
}

const TextEditContext = createContext<TextEditContextValue | null>(null);

export const TextEditProvider = ({ children }: { children: ReactNode }) => {
  const [edits, setEdits] = useState<TextEdit[]>([]);

  const addEdit = useCallback(
    (itemName: string, sku: string | null, originalText: string, newText: string) => {
      setEdits((prev) => [...prev, { itemName, sku, originalText, newText }]);
    },
    [],
  );

  const clearEdits = useCallback(() => setEdits([]), []);

  return (
    <TextEditContext.Provider value={{ edits, addEdit, clearEdits }}>
      {children}
    </TextEditContext.Provider>
  );
};

export const useTextEdits = () => {
  const ctx = useContext(TextEditContext);
  if (!ctx) throw new Error('useTextEdits must be used within TextEditProvider');
  return ctx;
};
