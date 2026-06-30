import React from 'react';
import { Snapshot } from '../../types';
import SnapshotViewer from './SnapshotViewer';
import LoadingSpinner from '../common/LoadingSpinner';

interface SnapshotListProps {
  snapshots: Snapshot[];
  loading?: boolean;
}

const SnapshotList: React.FC<SnapshotListProps> = ({ snapshots, loading = false }) => {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (snapshots.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">No snapshots yet</p>
        <p className="text-sm text-gray-400 mt-1">
          Snapshots are generated daily at 6 PM.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {snapshots.map((snapshot) => (
        <SnapshotViewer key={snapshot.id} snapshot={snapshot} />
      ))}
    </div>
  );
};

export default SnapshotList;