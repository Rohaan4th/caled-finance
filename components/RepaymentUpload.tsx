// components/RepaymentUpload.tsx - FIXED VERSION
'use client';

import { useState, useRef } from 'react';
import { Upload, FileText, CheckCircle, XCircle, RefreshCw } from 'lucide-react';

interface RepaymentUploadProps {
  loanId: string;
  borrowerName: string;
}

const RepaymentUpload = ({ loanId, borrowerName }: RepaymentUploadProps) => {
  const [file, setFile] = useState<File | null>(null);
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setMessage(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!file) {
      setMessage({ type: 'error', text: 'Please select a file' });
      return;
    }
    
    setUploading(true);
    setMessage(null);

    try {
      const formData = new FormData();
      formData.append('loanId', loanId);
      formData.append('amount', amount);
      formData.append('date', date);
      formData.append('notes', notes);
      formData.append('receipt', file);
      formData.append('borrowerName', borrowerName);

      const response = await fetch('/api/repayments/upload', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (result.success) {
        setMessage({ type: 'success', text: 'Receipt uploaded successfully!' });
        setFile(null);
        setAmount('');
        setNotes('');
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      } else {
        setMessage({ type: 'error', text: result.error || 'Upload failed' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setUploading(false);
    }
  };

  const resetForm = () => {
    setFile(null);
    setAmount('');
    setNotes('');
    setMessage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
      {/* Component content - same as before */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-bold text-gray-900">Upload Repayment Receipt</h3>
          <p className="text-gray-600 mt-1">Upload client payment confirmation</p>
        </div>
      </div>

      {/* ... rest of your component JSX ... */}
    </div>
  );
};

export default RepaymentUpload;