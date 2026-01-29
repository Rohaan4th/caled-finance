
'use client';

import { useState } from 'react';

interface StatusUpdaterProps {
  loanId: string;
  currentStatus: string;
  onStatusChange: (newStatus: string) => void;
}

const statusOptions = [
  { value: 'pending', label: 'Pending', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'approved', label: 'Approved', color: 'bg-blue-100 text-blue-800' },
  { value: 'rejected', label: 'Rejected', color: 'bg-red-100 text-red-800' },
  { value: 'active', label: 'Active', color: 'bg-green-100 text-green-800' },
  { value: 'defaulted', label: 'Defaulted', color: 'bg-orange-100 text-orange-800' },
  { value: 'completed', label: 'Completed', color: 'bg-purple-100 text-purple-800' },
];

export default function StatusUpdater({ loanId, currentStatus, onStatusChange }: StatusUpdaterProps) {
  const [selectedStatus, setSelectedStatus] = useState(currentStatus);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleUpdate = async () => {
    if (selectedStatus === currentStatus) {
      setMessage('Please select a different status');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      console.log('Updating loan:', loanId, 'to:', selectedStatus);
      
      // Use the update-status endpoint instead of the general loans endpoint
      const response = await fetch('/api/loans/update-status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          loanId: loanId,
          status: selectedStatus,
          notes: notes || '',
          userId: 'admin',
        }),
      });

      const result = await response.json();
      console.log('Update response:', result);

      if (result.success) {
        setMessage(`✅ Success! Status updated to ${selectedStatus}`);
        onStatusChange(selectedStatus);
        
        // Show success for 3 seconds
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage(`❌ Failed: ${result.error || 'Unknown error'}`);
      }
    } catch (error: any) {
      console.error('Update error:', error);
      setMessage(`❌ Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const currentStatusObj = statusOptions.find(s => s.value === currentStatus);
  const selectedStatusObj = statusOptions.find(s => s.value === selectedStatus);

  return (
    <div className="space-y-4">
      {message && (
        <div className={`p-3 rounded-lg ${message.includes('✅') ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
          {message}
        </div>
      )}
      
      <div className="bg-gray-50 p-3 rounded-lg">
        <p className="text-sm text-gray-600">Loan ID to update:</p>
        <p className="font-mono font-medium text-gray-900">{loanId}</p>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Current Status
          </label>
          <div className={`px-3 py-2 rounded-lg font-medium text-center ${currentStatusObj?.color || 'bg-gray-100 text-gray-800'}`}>
            {currentStatusObj?.label || currentStatus}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            New Status
          </label>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {selectedStatus !== currentStatus && (
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-700">
            Will update from <span className="font-medium">{currentStatusObj?.label || currentStatus}</span> to <span className="font-medium">{selectedStatusObj?.label || selectedStatus}</span>
          </p>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Notes (Optional)
        </label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add notes about this status change..."
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          rows={2}
        />
      </div>

      <button
        onClick={handleUpdate}
        disabled={loading || selectedStatus === currentStatus}
        className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
      >
        {loading ? (
          <span className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
            Updating...
          </span>
        ) : `Update to ${selectedStatusObj?.label || 'New Status'}`}
      </button>
    </div>
  );
}