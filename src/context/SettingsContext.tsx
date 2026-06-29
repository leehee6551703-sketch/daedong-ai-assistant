import React, { createContext, useContext, useEffect, useState } from 'react';
import { addMonths, differenceInDays } from 'date-fns';

export interface MaintenanceTask {
  id: string;
  name: string;
  intervalMonths: number;
  lastMaintained: Date;
  history: Date[];
}

interface SettingsContextType {
  largeText: boolean;
  toggleLargeText: () => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  maintenanceTasks: MaintenanceTask[];
  addMaintenanceTask: (name: string, intervalMonths: number) => void;
  deleteMaintenanceTask: (id: string) => void;
  recordMaintenance: (id: string) => void;
  recordCustomMaintenance: (id: string, date: Date, name: string) => void;
  addOrUpdateMaintenanceRecord: (name: string, date: Date, intervalMonths: number) => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [largeText, setLargeText] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [maintenanceTasks, setMaintenanceTasks] = useState<MaintenanceTask[]>(() => {
    const saved = localStorage.getItem('maintenance_tasks');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.map((p: any) => ({
          ...p,
          lastMaintained: new Date(p.lastMaintained),
          history: p.history.map((h: string) => new Date(h))
        }));
      } catch (e) {}
    }
    return [
      { id: '1', name: 'TMR 배합기 오일', intervalMonths: 6, lastMaintained: addMonths(new Date(), -6 + 12/30), history: [addMonths(new Date(), -12), addMonths(new Date(), -6 + 12/30)] }, // ~D-12 roughly
    ];
  });

  useEffect(() => {
    localStorage.setItem('maintenance_tasks', JSON.stringify(maintenanceTasks));
  }, [maintenanceTasks]);


  useEffect(() => {
    if (largeText) {
      document.documentElement.classList.add('large-text');
    } else {
      document.documentElement.classList.remove('large-text');
    }
  }, [largeText]);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleLargeText = () => setLargeText((prev) => !prev);
  const toggleDarkMode = () => setIsDarkMode((prev) => !prev);

  const addMaintenanceTask = (name: string, intervalMonths: number) => {
    const now = new Date();
    const newTask: MaintenanceTask = {
      id: Date.now().toString(),
      name,
      intervalMonths,
      lastMaintained: now,
      history: [now]
    };
    setMaintenanceTasks(prev => [...prev, newTask]);
  };

  const deleteMaintenanceTask = (id: string) => {
    setMaintenanceTasks(prev => prev.filter(task => task.id !== id));
  };

  const recordMaintenance = (id: string) => {
    const now = new Date();
    setMaintenanceTasks(prev => prev.map(task => 
      task.id === id ? { ...task, lastMaintained: now, history: [now, ...task.history] } : task
    ));
  };

  const recordCustomMaintenance = (id: string, date: Date, name: string) => {
    setMaintenanceTasks(prev => prev.map(task => 
      task.id === id ? { ...task, name, lastMaintained: date, history: [date, ...task.history] } : task
    ));
  };

  const addOrUpdateMaintenanceRecord = (name: string, date: Date, intervalMonths: number) => {
    setMaintenanceTasks(prev => {
      const existingTask = prev.find(task => task.name.trim() === name.trim());
      if (existingTask) {
        return prev.map(task => 
          task.id === existingTask.id 
            ? { 
                ...task, 
                intervalMonths: intervalMonths, 
                lastMaintained: date.getTime() > new Date(task.lastMaintained).getTime() ? date : task.lastMaintained,
                history: [date, ...task.history].sort((a, b) => new Date(b).getTime() - new Date(a).getTime())
              }
            : task
        );
      } else {
        const newTask: MaintenanceTask = {
          id: Date.now().toString(),
          name: name.trim(),
          intervalMonths,
          lastMaintained: date,
          history: [date]
        };
        return [newTask, ...prev];
      }
    });
  };

  return (
    <SettingsContext.Provider value={{ 
      largeText, toggleLargeText, 
      isDarkMode, toggleDarkMode,
      maintenanceTasks, addMaintenanceTask, deleteMaintenanceTask, recordMaintenance, recordCustomMaintenance, addOrUpdateMaintenanceRecord
    }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}
