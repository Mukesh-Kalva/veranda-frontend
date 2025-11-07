import React, { useEffect, useState } from 'react';
import { useDesignChangeTracker } from '../hooks/useDesignChangeTracker';
import { DesignConfig } from '../pages/design-studio/featurespanel/types';

interface DesignChangeTrackerProps {
  projectId: number;
  currentConfig: DesignConfig;
  onConfigChange?: (newConfig: DesignConfig) => void;
}

export const DesignChangeTracker: React.FC<DesignChangeTrackerProps> = ({
  projectId,
  currentConfig,
  onConfigChange
}) => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [lastSavedConfig, setLastSavedConfig] = useState<DesignConfig | null>(null);

  const {
    isTracking,
    pendingChanges,
    startTracking,
    stopTracking,
    updateConfig,
    saveChanges,
    getChangesForPdf,
    clearChanges,
    resetTracking,
    hasPendingChanges
  } = useDesignChangeTracker({
    projectId,
    onChangesSaved: (changes) => {
      console.log('Design changes saved:', changes);
      setLastSavedConfig(JSON.parse(JSON.stringify(currentConfig)));
    },
    onError: (error) => {
      console.error('Design change tracking error:', error);
    }
  });

  // Initialize tracking when component mounts
  useEffect(() => {
    if (projectId && currentConfig && !isInitialized) {
      startTracking(currentConfig);
      setLastSavedConfig(JSON.parse(JSON.stringify(currentConfig)));
      setIsInitialized(true);
    }
  }, [projectId, currentConfig, isInitialized, startTracking]);

  // Update config when it changes
  useEffect(() => {
    if (isTracking && isInitialized && lastSavedConfig) {
      updateConfig(currentConfig);
    }
  }, [currentConfig, isTracking, isInitialized, lastSavedConfig, updateConfig]);

  const handleSaveChanges = async () => {
    if (hasPendingChanges) {
      const result = await saveChanges();
      if (result.success) {
        alert(`Successfully saved ${pendingChanges.length} design changes!`);
        onConfigChange?.(currentConfig);
      } else {
        alert(`Failed to save changes: ${result.message}`);
      }
    }
  };

  const handleResetTracking = () => {
    if (currentConfig) {
      resetTracking(currentConfig);
      setLastSavedConfig(JSON.parse(JSON.stringify(currentConfig)));
      alert('Design change tracking reset to current configuration.');
    }
  };

  const handleClearChanges = () => {
    clearChanges();
    alert('Pending changes cleared.');
  };

  if (!isTracking) {
    return (
      <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <p className="text-sm text-yellow-800">
          Design change tracking is not active. Make sure you have a valid project ID and configuration.
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-medium text-blue-900">
          Design Change Tracker
        </h3>
        <div className="flex items-center space-x-2">
          <div className={`w-2 h-2 rounded-full ${isTracking ? 'bg-green-500' : 'bg-red-500'}`}></div>
          <span className="text-xs text-blue-700">
            {isTracking ? 'Tracking Active' : 'Tracking Inactive'}
          </span>
        </div>
      </div>

      {hasPendingChanges && (
        <div className="mb-3 p-3 bg-orange-50 border border-orange-200 rounded">
          <p className="text-sm text-orange-800 mb-2">
            You have {pendingChanges.length} pending design changes:
          </p>
          <div className="max-h-32 overflow-y-auto">
            {pendingChanges.map((change, index) => (
              <div key={index} className="text-xs text-orange-700 mb-1">
                • {change.description || `${change.component} ${change.field_name} changed`}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {hasPendingChanges && (
          <>
            <button
              onClick={handleSaveChanges}
              className="px-3 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700 transition-colors"
            >
              Save Changes ({pendingChanges.length})
            </button>
            <button
              onClick={handleClearChanges}
              className="px-3 py-1 bg-gray-600 text-white text-xs rounded hover:bg-gray-700 transition-colors"
            >
              Clear Changes
            </button>
          </>
        )}
        
        <button
          onClick={handleResetTracking}
          className="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors"
        >
          Reset Tracking
        </button>

        <button
          onClick={stopTracking}
          className="px-3 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700 transition-colors"
        >
          Stop Tracking
        </button>
      </div>

      <div className="mt-3 text-xs text-blue-600">
        <p>Project ID: {projectId}</p>
        <p>Last saved: {lastSavedConfig ? 'Configuration saved' : 'No saves yet'}</p>
      </div>
    </div>
  );
};

export default DesignChangeTracker;

