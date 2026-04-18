import { useState, useMemo } from 'react';
import { isWithinInterval, parseISO, startOfDay, endOfDay } from 'date-fns';

export function useVehicleFilter(vehicles) {
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    approvalStatus: '',
    vehicleGroup: '',
    partsDemandStatus: '',
    unit: '',
    dateRange: {
      start: '',
      end: '',
    },
  });

  const filteredVehicles = useMemo(() => {
    return vehicles.filter((v) => {
      // 1. Text Search (Requirement 5)
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const matchesText = 
          v.baNumber?.toLowerCase().includes(q) ||
          v.model?.toLowerCase().includes(q) ||
          v.unit?.toLowerCase().includes(q) ||
          v.majorFault?.toLowerCase().includes(q) ||
          (v.faults && v.faults.some(f => f.description?.toLowerCase().includes(q)));
        
        if (!matchesText) return false;
      }

      // 2. Select Filters
      if (filters.status && v.status !== filters.status) return false;
      if (filters.approvalStatus && v.approvalStatus !== filters.approvalStatus) return false;
      if (filters.vehicleGroup && v.vehicleGroup !== filters.vehicleGroup) return false;
      if (filters.partsDemandStatus && v.partsDemandStatus !== filters.partsDemandStatus) return false;
      if (filters.unit && v.unit !== filters.unit) return false;

      // 3. Date Range (Requirement 5)
      if (filters.dateRange.start || filters.dateRange.end) {
        try {
          const vDate = v.createdAt?.toDate ? v.createdAt.toDate() : parseISO(v.inDate);
          
          if (filters.dateRange.start) {
            const start = startOfDay(parseISO(filters.dateRange.start));
            if (vDate < start) return false;
          }
          
          if (filters.dateRange.end) {
            const end = endOfDay(parseISO(filters.dateRange.end));
            if (vDate > end) return false;
          }
        } catch (e) {
          // If date parsing fails, skip this filter for this record
        }
      }

      return true;
    });
  }, [vehicles, filters]);

  const setFilter = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      status: '',
      approvalStatus: '',
      vehicleGroup: '',
      partsDemandStatus: '',
      unit: '',
      dateRange: {
        start: '',
        end: '',
      },
    });
  };

  return {
    filters,
    setFilter,
    clearFilters,
    filteredVehicles,
  };
}
