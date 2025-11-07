import { useCallback, useRef, useState } from 'react';
import { DesignConfig } from '../pages/design-studio/featurespanel/types';

interface DesignChange {
  change_type: string;
  component: string;
  field_name: string;
  old_value: string | number | null;
  new_value: string | number | null;
  change_details?: any;
  model_type?: string;
  description?: string;
}

interface UseDesignChangeTrackerProps {
  projectId: number;
  onChangesSaved?: (changes: DesignChange[]) => void;
  onError?: (error: string) => void;
}

export const useDesignChangeTracker = ({ 
  projectId, 
  onChangesSaved, 
  onError 
}: UseDesignChangeTrackerProps) => {
  const [isTracking, setIsTracking] = useState(false);
  const [pendingChanges, setPendingChanges] = useState<DesignChange[]>([]);
  const previousConfigRef = useRef<DesignConfig | null>(null);
  const currentConfigRef = useRef<DesignConfig | null>(null);

  // Start tracking changes
  const startTracking = useCallback((initialConfig: DesignConfig) => {
    previousConfigRef.current = JSON.parse(JSON.stringify(initialConfig));
    currentConfigRef.current = JSON.parse(JSON.stringify(initialConfig));
    setIsTracking(true);
  }, []);

  // Stop tracking changes
  const stopTracking = useCallback(() => {
    setIsTracking(false);
    previousConfigRef.current = null;
    currentConfigRef.current = null;
    setPendingChanges([]);
  }, []);

  // Update current configuration and detect changes
  const updateConfig = useCallback((newConfig: DesignConfig) => {
    if (!isTracking || !previousConfigRef.current) {
      return;
    }

    currentConfigRef.current = JSON.parse(JSON.stringify(newConfig));
    const changes = detectChanges(previousConfigRef.current, newConfig);
    
    if (changes.length > 0) {
      setPendingChanges(prev => [...prev, ...changes]);
    }
  }, [isTracking]);

  // Save changes to backend
  const saveChanges = useCallback(async () => {
    if (pendingChanges.length === 0) {
      return { success: true, message: 'No changes to save' };
    }

    try {
      const response = await fetch('/api/design-changes/multiple', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
        },
        body: JSON.stringify({
          project_id: projectId,
          changes: pendingChanges
        })
      });

      const result = await response.json();

      if (result.success) {
        setPendingChanges([]);
        onChangesSaved?.(pendingChanges);
        return { success: true, message: result.message, data: result.data };
      } else {
        throw new Error(result.message || 'Failed to save changes');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to save changes';
      onError?.(errorMessage);
      return { success: false, message: errorMessage };
    }
  }, [pendingChanges, projectId, onChangesSaved, onError]);

  // Get changes for PDF export
  const getChangesForPdf = useCallback(async () => {
    try {
      const response = await fetch(`/api/design-changes/summary-for-pdf?project_id=${projectId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
        }
      });

      const result = await response.json();

      if (result.success) {
        return result.data;
      } else {
        throw new Error(result.message || 'Failed to fetch changes');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch changes';
      onError?.(errorMessage);
      return [];
    }
  }, [projectId, onError]);

  // Clear pending changes
  const clearChanges = useCallback(() => {
    setPendingChanges([]);
  }, []);

  // Reset tracking with new base configuration
  const resetTracking = useCallback((newBaseConfig: DesignConfig) => {
    previousConfigRef.current = JSON.parse(JSON.stringify(newBaseConfig));
    currentConfigRef.current = JSON.parse(JSON.stringify(newBaseConfig));
    setPendingChanges([]);
  }, []);

  return {
    isTracking,
    pendingChanges,
    startTracking,
    stopTracking,
    updateConfig,
    saveChanges,
    getChangesForPdf,
    clearChanges,
    resetTracking,
    hasPendingChanges: pendingChanges.length > 0
  };
};

// Helper function to detect changes between configurations
function detectChanges(oldConfig: DesignConfig, newConfig: DesignConfig): DesignChange[] {
  const changes: DesignChange[] = [];

  // Track roof type changes
  if (oldConfig.shape.roofType !== newConfig.shape.roofType) {
    changes.push({
      change_type: 'roof_type',
      component: 'roof',
      field_name: 'roofType',
      old_value: oldConfig.shape.roofType,
      new_value: newConfig.shape.roofType,
      model_type: newConfig.shape.roofType,
      description: `Roof type changed from ${oldConfig.shape.roofType} to ${newConfig.shape.roofType}`,
      change_details: {
        old_roof_type: oldConfig.shape.roofType,
        new_roof_type: newConfig.shape.roofType,
        impact: 'structural'
      }
    });
  }

  // Track dimension changes
  const dimensionFields = ['length', 'width', 'height', 'pitchAngle'] as const;
  dimensionFields.forEach(field => {
    const oldValue = oldConfig.shape.dimensions[field];
    const newValue = newConfig.shape.dimensions[field];
    
    if (oldValue !== newValue) {
      changes.push({
        change_type: 'dimensions',
        component: 'frame',
        field_name: field,
        old_value: oldValue,
        new_value: newValue,
        model_type: newConfig.shape.roofType,
        description: `${field.charAt(0).toUpperCase() + field.slice(1)} changed from ${oldValue} to ${newValue}`,
        change_details: {
          old_dimensions: oldConfig.shape.dimensions,
          new_dimensions: newConfig.shape.dimensions,
          field_changed: field,
          impact: 'structural'
        }
      });
    }
  });

  // Track orientation changes
  if (oldConfig.shape.orientation !== newConfig.shape.orientation) {
    changes.push({
      change_type: 'orientation',
      component: 'frame',
      field_name: 'orientation',
      old_value: oldConfig.shape.orientation,
      new_value: newConfig.shape.orientation,
      model_type: newConfig.shape.roofType,
      description: `Orientation changed from ${oldConfig.shape.orientation} to ${newConfig.shape.orientation}`,
      change_details: {
        old_orientation: oldConfig.shape.orientation,
        new_orientation: newConfig.shape.orientation,
        impact: 'structural'
      }
    });
  }

  // Track roofing material changes
  const roofingFields = ['roofsheetType', 'material', 'span', 'laying'] as const;
  roofingFields.forEach(field => {
    const oldValue = oldConfig.roofing[field];
    const newValue = newConfig.roofing[field];
    
    if (oldValue !== newValue) {
      changes.push({
        change_type: 'materials',
        component: 'roofing',
        field_name: field,
        old_value: oldValue,
        new_value: newValue,
        model_type: newConfig.shape.roofType,
        description: `Roofing ${field} changed from ${oldValue} to ${newValue}`,
        change_details: {
          old_roofing: oldConfig.roofing,
          new_roofing: newConfig.roofing,
          field_changed: field,
          impact: 'material'
        }
      });
    }
  });

  // Track roofing color changes
  if (oldConfig.roofing.color !== newConfig.roofing.color) {
    changes.push({
      change_type: 'colors',
      component: 'roofing',
      field_name: 'color',
      old_value: oldConfig.roofing.color,
      new_value: newConfig.roofing.color,
      model_type: newConfig.shape.roofType,
      description: `Roofing color changed from ${oldConfig.roofing.color} to ${newConfig.roofing.color}`,
      change_details: {
        old_color: oldConfig.roofing.color,
        new_color: newConfig.roofing.color,
        impact: 'aesthetic'
      }
    });
  }

  // Track overhang changes
  const overhangFields = ['front', 'back', 'left', 'right'] as const;
  overhangFields.forEach(field => {
    const oldValue = oldConfig.roofing.overhangs[field];
    const newValue = newConfig.roofing.overhangs[field];
    
    if (oldValue !== newValue) {
      changes.push({
        change_type: 'dimensions',
        component: 'roofing',
        field_name: `overhang_${field}`,
        old_value: oldValue,
        new_value: newValue,
        model_type: newConfig.shape.roofType,
        description: `${field.charAt(0).toUpperCase() + field.slice(1)} overhang changed from ${oldValue} to ${newValue}`,
        change_details: {
          old_overhangs: oldConfig.roofing.overhangs,
          new_overhangs: newConfig.roofing.overhangs,
          field_changed: field,
          impact: 'structural'
        }
      });
    }
  });

  // Track beam changes
  const beamComponents = ['posts', 'fascia', 'purlins', 'rafters'] as const;
  beamComponents.forEach(component => {
    const oldBeam = oldConfig.beams[component];
    const newBeam = newConfig.beams[component];

    // Track type changes
    if (oldBeam.type !== newBeam.type) {
      changes.push({
        change_type: 'materials',
        component: 'beams',
        field_name: `${component}_type`,
        old_value: oldBeam.type,
        new_value: newBeam.type,
        model_type: newConfig.shape.roofType,
        description: `${component.charAt(0).toUpperCase() + component.slice(1)} type changed from ${oldBeam.type} to ${newBeam.type}`,
        change_details: {
          component,
          old_type: oldBeam.type,
          new_type: newBeam.type,
          impact: 'structural'
        }
      });
    }

    // Track color changes
    if (oldBeam.color !== newBeam.color) {
      changes.push({
        change_type: 'colors',
        component: 'beams',
        field_name: `${component}_color`,
        old_value: oldBeam.color,
        new_value: newBeam.color,
        model_type: newConfig.shape.roofType,
        description: `${component.charAt(0).toUpperCase() + component.slice(1)} color changed from ${oldBeam.color} to ${newBeam.color}`,
        change_details: {
          component,
          old_color: oldBeam.color,
          new_color: newBeam.color,
          impact: 'aesthetic'
        }
      });
    }
  });

  // Track gutter changes
  if (oldConfig.gutters.type !== newConfig.gutters.type) {
    changes.push({
      change_type: 'materials',
      component: 'gutters',
      field_name: 'type',
      old_value: oldConfig.gutters.type,
      new_value: newConfig.gutters.type,
      model_type: newConfig.shape.roofType,
      description: `Gutter type changed from ${oldConfig.gutters.type} to ${newConfig.gutters.type}`,
      change_details: {
        old_gutters: oldConfig.gutters,
        new_gutters: newConfig.gutters,
        field_changed: 'type',
        impact: 'drainage'
      }
    });
  }

  if (oldConfig.gutters.color !== newConfig.gutters.color) {
    changes.push({
      change_type: 'colors',
      component: 'gutters',
      field_name: 'color',
      old_value: oldConfig.gutters.color,
      new_value: newConfig.gutters.color,
      model_type: newConfig.shape.roofType,
      description: `Gutter color changed from ${oldConfig.gutters.color} to ${newConfig.gutters.color}`,
      change_details: {
        old_color: oldConfig.gutters.color,
        new_color: newConfig.gutters.color,
        impact: 'aesthetic'
      }
    });
  }

  // Track layer visibility changes
  const layerFields = ['attachment', 'roofSheet', 'beamsAndPosts', 'guttersAndDownpipes', 'footing'] as const;
  layerFields.forEach(field => {
    const oldValue = oldConfig.layers[field];
    const newValue = newConfig.layers[field];
    
    if (oldValue !== newValue) {
      changes.push({
        change_type: 'display',
        component: 'layers',
        field_name: field,
        old_value: oldValue,
        new_value: newValue,
        model_type: newConfig.shape.roofType,
        description: `${field} layer visibility changed from ${oldValue} to ${newValue}`,
        change_details: {
          old_layers: oldConfig.layers,
          new_layers: newConfig.layers,
          field_changed: field,
          impact: 'display'
        }
      });
    }
  });

  return changes;
}

