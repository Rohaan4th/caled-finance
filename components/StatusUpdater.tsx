'use client'

import { useState } from 'react';
import { CheckCircle, XCircle, Clock, AlertCircle, TrendingUp } from 'lucide-react';

interface StatusUpdaterProps {
  loanId: string;
  currentStatus: string;
  onStatusChange?: (newStatus: string) => void;
}

const statusOptions = [
  { value: 'pending', label: 'Pending', icon: Clock, color: 'text-yellow-600 bg-yellow-100' },
  { value: 'approved', label: 'Approved', icon: CheckCircle, color: 'text-blue-600 bg-blue-100' },
  { value: 'rejected', label: 'Rejected', icon: XCircle, color: 'text-red-600 bg-red-100' },
  { value: 'active', label: 'Active', icon: TrendingUp, color: 'text-green-600 bg-green-100' },
  { value: 'defaulted', label: 'Defaulted', icon: AlertCircle, color: 'text-orange-600 bg-orange-100' },
  { value: 'completed', label: 'Completed', icon: CheckCircle, color: 'text-purple-600 bg-purple-100' },
];

export default function StatusUpdater({ loanId, currentStatus, onStatusChange }: StatusUpdaterProps) {
  const [status, setStatus] = useState(currentStatus);
  const [updating, setUpdating] = useState(false);
  const [notes, setNotes] = useState('');
  
  const handleStatusUpdate = async (newStatus: string) => {
    if (newStatus === status) return;
    
    setUpdating(true);
    try {
      const response = await fetch('/api/loans/update-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          loanId, 
          status: newStatus,
          notes: notes.trim() || undefined
        }),
      });
      
      const result = await response.json();
      
      if (result.success) {
        setStatus(newStatus);
        setNotes('');
        if (onStatusChange) onStatusChange(newStatus);
        alert(`✅ Status updated to ${newStatus}`);
      } else {
        alert(`❌ Failed: ${result.error}`);
      }
    } catch (error) {
      console.error('Error updating status:', error);
      alert('❌ Failed to update status');
    } finally {
      setUpdating(false);
    }
  };
  
  const currentStatusOption = statusOptions.find(opt => opt.value === status);
  
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {currentStatusOption && (
            <>
              <div className={`p-2 rounded-lg ${currentStatusOption.color}`}>
                <currentStatusOption.icon size={20} />
              </div>
              <div>
                <p className="font-medium text-gray-900">Current Status</p>
                <p className={`text-sm font-semibold ${currentStatusOption.color.split(' ')[0]}`}>
                  {currentStatusOption.label}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Update Status
        </label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-4">
          {statusOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => handleStatusUpdate(option.value)}
              disabled={updating || status === option.value}
              className={`flex flex-col items-center p-3 rounded-lg border transition-all ${
                status === option.value
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
              } ${updating ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <div className={`p-2 rounded-lg mb-2 ${option.color}`}>
                <option.icon size={18} />
              </div>
              <span className="text-sm font-medium">{option.label}</span>
            </button>
          ))}
        </div>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Status Notes (Optional)
        </label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add notes about this status change..."
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          rows={2}
        />
      </div>
      
      {updating && (
        <div className="flex items-center space-x-2 text-blue-600">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
          <span>Updating status...</span>
        </div>
      )}
    </div>
  );
}