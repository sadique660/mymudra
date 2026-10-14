'use client';

import { useState, useEffect } from 'react';
import { Modal } from '@/shared/ui/modal/Modal';
import { Button } from '@/shared/ui/button/Button';
import { fetchTelecallers } from '@/lib/api/leads';

type Telecaller = {
  id: string;
  name: string;
};

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onAssign: (telecallerId: string) => Promise<void>;
  count: number;
};

export function BulkAssignmentModal({ isOpen, onClose, onAssign, count }: Props) {
  const [telecallerId, setTelecallerId] = useState('');
  const [isAssigning, setIsAssigning] = useState(false);
  const [telecallers, setTelecallers] = useState<Telecaller[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const loadTelecallers = async () => {
    setIsLoading(true);
    try {
      const data = await fetchTelecallers();
      setTelecallers(data);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadTelecallers();
    }
  }, [isOpen]);

  const handleAssign = async () => {
    if (!telecallerId) return;
    
    setIsAssigning(true);
    try {
      await onAssign(telecallerId);
      onClose();
    } finally {
      setIsAssigning(false);
    }
  };

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose}
      title={`Assign ${count} Leads`}
    >
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Select Telecaller
          </label>
          <select
            value={telecallerId}
            onChange={(e) => setTelecallerId(e.target.value)}
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            disabled={isLoading}
          >
            <option value="">Select telecaller</option>
            {telecallers.map((telecaller) => (
              <option key={telecaller.id} value={telecaller.id}>
                {telecaller.name}
              </option>
            ))}
          </select>
        </div>
        
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button 
            onClick={handleAssign}
            disabled={!telecallerId || isAssigning}
            isLoading={isAssigning}
          >
            Assign
          </Button>
        </div>
      </div>
    </Modal>
  );
}
