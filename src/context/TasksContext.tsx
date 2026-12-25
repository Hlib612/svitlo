/* eslint-disable react-refresh/only-export-components -- провайдер і хук контексту в одному файлі */
import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import type { Task, TaskFormInput } from '../types/task';

const STORAGE_KEY = 'svitloplan_tasks_v1';

interface TasksContextValue {
  tasks: Task[];
  addTask: (taskData: TaskFormInput) => void;
  updateTask: (id: string, taskData: TaskFormInput) => void;
  toggleTaskStatus: (id: string) => void;
  deleteTaskWithUndo: (id: string) => void;
  undoDelete: () => void;
  lastDeletedTask: Task | null;
}

const TasksContext = createContext<TasksContextValue | undefined>(undefined);

const generateId = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
};

export const TasksProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [tasks, setTasks] = useState<Task[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Task[]) : [];
    } catch {
      return [];
    }
  });

  const [lastDeletedTask, setLastDeletedTask] = useState<Task | null>(null);
  const undoTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
      console.error('Помилка збереження задач у localStorage:', error);
    }
  }, [tasks]);

  useEffect(() => {
    return () => {
      if (undoTimeoutRef.current) {
        window.clearTimeout(undoTimeoutRef.current);
      }
    };
  }, []);

  const addTask = (taskData: TaskFormInput) => {
    const newTask: Task = {
      ...taskData,
      id: generateId(),
      completed: false,
      createdAt: Date.now(),
    };
    setTasks((prev) => [newTask, ...prev]);
  };

  const updateTask = (id: string, taskData: TaskFormInput) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, ...taskData } : task))
    );
  };

  const toggleTaskStatus = (id: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const deleteTaskWithUndo = (id: string) => {
    const target = tasks.find((t) => t.id === id);
    if (!target) return;

    setTasks((prev) => prev.filter((t) => t.id !== id));
    setLastDeletedTask(target);

    if (undoTimeoutRef.current) {
      window.clearTimeout(undoTimeoutRef.current);
    }

    undoTimeoutRef.current = window.setTimeout(() => {
      setLastDeletedTask(null);
    }, 5000);
  };

  const undoDelete = () => {
    if (!lastDeletedTask) return;
    setTasks((prev) => [lastDeletedTask, ...prev]);
    setLastDeletedTask(null);
    if (undoTimeoutRef.current) {
      window.clearTimeout(undoTimeoutRef.current);
    }
  };

  return (
    <TasksContext.Provider
      value={{
        tasks,
        addTask,
        updateTask,
        toggleTaskStatus,
        deleteTaskWithUndo,
        undoDelete,
        lastDeletedTask,
      }}
    >
      {children}
    </TasksContext.Provider>
  );
};

export const useTasks = (): TasksContextValue => {
  const ctx = useContext(TasksContext);
  if (!ctx) {
    throw new Error('useTasks must be used within TasksProvider');
  }
  return ctx;
};