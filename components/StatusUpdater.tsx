
'use client';

import { useState } from 'react';

interface StatusUpdaterProps {
  loanId: string; // This is the loanId (e.g., "LN-2024-001")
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
  const [error, setError] = useState('');
  const [debugInfo, setDebugInfo] = useState<any>(null);

  // First, let's test the API connection
  const testApiConnection = async () => {
    setLoading(true);
    setError('');
    setDebugInfo(null);
    
    try {
      // Test 1: Check if we can fetch loans
      console.log('Testing API connection for loanId:', loanId);
      
      // Try to get the loan first
      const response = await fetch(`/api/loans/${loanId}`);
      const result = await response.json();
      
      console.log('API Response:', result);
      
      if (result.success) {
        setDebugInfo({
          loanFound: true,
          loanData: result.data,
          availableLoans: null
        });
        alert(`✅ Found loan: ${result.data.loanId} - Status: ${result.data.status}`);
      } else {
        // If not found, check what loans are available
        const allLoansResponse = await fetch('/api/loans?limit=5');
        const allLoansResult = await allLoansResponse.json();
        
        setDebugInfo({
          loanFound: false,
          searchedLoanId: loanId,
          availableLoans: allLoansResult.success ? allLoansResult.data : [],
          error: result.error
        });
        
        setError(`Loan "${loanId}" not found. Available loans: ${allLoansResult.success ? 
          allLoansResult.data.map((l: any) => l.loanId).join(', ') : 'none'}`);
      }
    } catch (error: any) {
      console.error('API Test failed:', error);
      setError(`API Connection failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async () => {
    if (selectedStatus === currentStatus) {
      alert('Please select a different status');
      return;
    }

    setLoading(true);
    setError('');
    setDebugInfo(null);

    try {
      console.log('Updating loan status:', { loanId, currentStatus, newStatus: selectedStatus, notes });
      
      // Method 1: Try the main loans API PUT method
      const response = await fetch(`/api/loans/${loanId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: selectedStatus,
          notes: notes || undefined,
          userId: 'admin',
        }),
      });

      const result = await response.json();
      console.log('Update response:', result);

      if (result.success) {
        alert(`✅ Status updated to ${selectedStatus}`);
        onStatusChange(selectedStatus);
        return;
      } else {
        // Method 2: Try the update-status endpoint
        console.log('Method 1 failed, trying update-status endpoint...');
        
        const response2 = await fetch('/api/loans/update-status', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            loanId: loanId,
            status: selectedStatus,
            notes: notes,
            userId: 'admin',
          }),
        });

        const result2 = await response2.json();
        console.log('Update-status response:', result2);

        if (result2.success) {
          alert(`✅ Status updated to ${selectedStatus}`);
          onStatusChange(selectedStatus);
        } else {
          throw new Error(result2.error || 'Failed to update status');
        }
      }
    } catch (error: any) {
      console.error('Error updating status:', error);
      setError(`Failed to update status: ${error.message}`);
      
      // Show detailed error
      if (error.message.includes('Loan not found')) {
        setError(`Loan "${loanId}" not found. Please check the loan ID and try again.`);
      }
    } finally {
      setLoading(false);
    }
  };

  const currentStatusObj = statusOptions.find(s => s.value === currentStatus);
  const selectedStatusObj = statusOptions.find(s => s.value === selectedStatus);

  return (
    <div className="space-y-4">
      {/* Debug Info */}
      {debugInfo && (
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <h4 className="font-medium text-blue-800 mb-2">Debug Information</h4>
          <pre className="text-xs bg-white p-2 rounded border overflow-auto max-h-40">
            {JSON.stringify(debugInfo, null, 2)}
          </pre>
        </div>
      )}
      
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-600 text-sm font-medium">{error}</p>
          <p className="text-red-500 text-xs mt-1">Loan ID: {loanId}</p>
          <p className="text-red-500 text-xs">Current Status: {currentStatus}</p>
        </div>
      )}
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Current Status
          </label>
          <div className={`px-3 py-1.5 rounded-lg text-sm font-medium ${currentStatusObj?.color || 'bg-gray-100 text-gray-800'}`}>
            {currentStatusObj?.label || currentStatus}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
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

      {selectedStatus !== currentStatus && selectedStatusObj && (
        <div className="p-3 border rounded-lg" style={{ 
          backgroundColor: selectedStatusObj.color.split(' ')[0].replace('bg-', 'bg-').replace('-100', '-50'),
          borderColor: selectedStatusObj.color.split(' ')[0].replace('bg-', 'border-').replace('-100', '-200')
        }}>
          <div className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded-full ${selectedStatusObj.color.split(' ')[1]}`}></div>
            <span className="text-sm font-medium">
              Changing from <span className={currentStatusObj?.color}>{currentStatusObj?.label}</span> to <span className={selectedStatusObj.color}>{selectedStatusObj.label}</span>
            </span>
          </div>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Notes (Optional)
        </label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add notes about this status change..."
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          rows={3}
        />
      </div>

      <div className="flex space-x-3 pt-4">
        <button
          onClick={handleStatusUpdate}
          disabled={loading || selectedStatus === currentStatus}
          className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <span className="flex items-center justify-center">
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Updating...
            </span>
          ) : 'Update Status'}
        </button>
        
        <button
          onClick={testApiConnection}
          disabled={loading}
          className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
        >
          Test Connection
        </button>
      </div>
    </div>
  );
}
