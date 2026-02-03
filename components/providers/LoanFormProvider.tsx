// components/providers/LoanFormProvider.tsx
'use client';

import { useState, createContext, useContext, ReactNode } from 'react';
import LoanForm from '../loans/LoanForm';

interface LoanFormContextType {
  isOpen: boolean;
  openLoanForm: () => void;
  closeLoanForm: () => void;
}

const LoanFormContext = createContext<LoanFormContextType | undefined>(undefined);

export function useLoanForm() {
  const context = useContext(LoanFormContext);
  if (!context) {
    throw new Error('useLoanForm must be used within LoanFormProvider');
  }
  return context;
}

export function LoanFormProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  const openLoanForm = () => setIsOpen(true);
  const closeLoanForm = () => setIsOpen(false);

  return (
    <LoanFormContext.Provider value={{ isOpen, openLoanForm, closeLoanForm }}>
      {children}
      {/* Render LoanForm at root level */}
      <LoanForm
        isOpen={isOpen}
        onClose={closeLoanForm}
        onSubmit={async () => {
          closeLoanForm();
          // You can add form submission logic here
        }}
      />
    </LoanFormContext.Provider>
  );
}