import { useState, useMemo, useRef } from 'react';
import { useTasks } from '../context/TasksContext';
import type { Task, TagFilter, TaskStatusFilter, TaskFormInput } from '../types/task';
import { TAG_META } from '../types/task';
import { TaskCard } from '../components/TaskCard';
import { TaskFormPanel } from '../components/TaskFormPanel';
import styles from '../styles/queue.module.scss';

const FILTER_CHIPS: { value: TagFilter; label: string }[] = [
  { value: 'all', label: 'Усі' },
  { value: 'light', label: TAG_META.light.shortLabel },
  { value: 'internet', label: TAG_META.internet.shortLabel },
  { value: 'none', label: TAG_META.none.shortLabel },
];

export default function QueuePage() {
  const {
    tasks,
    addTask,
    updateTask,
    toggleTaskStatus,
    deleteTaskWithUndo,
    undoDelete,
    lastDeletedTask,
  } = useTasks();

  const [statusFilter, setStatusFilter] = useState<TaskStatusFilter>('active');
  const [tagFilter, setTagFilter] = useState<TagFilter>('all');
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const titleInputRef = useRef<HTMLInputElement | null>(null);

  const counts = useMemo(() => {
    const active = tasks.filter((t) => !t.completed).length;
    const completed = tasks.filter((t) => t.completed).length;
    return { active, completed, total: tasks.length };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesStatus =
        statusFilter === 'active' ? !task.completed : task.completed;
      const matchesTag = tagFilter === 'all' || task.tag === tagFilter;
      return matchesStatus && matchesTag;
    });
  }, [tasks, statusFilter, tagFilter]);

  const focusFormInput = () => {
    const el = document.getElementById('desktop-task-title') as HTMLInputElement | null;
    titleInputRef.current = el;
    el?.focus();
  };

  const handleSelectEdit = (task: Task) => {
    setEditingTask(task);
    window.setTimeout(focusFormInput, 0);
  };

  const handleCancelEdit = () => {
    setEditingTask(null);
  };

  const handleSaveTask = (data: TaskFormInput) => {
    if (editingTask) {
      updateTask(editingTask.id, data);
      setEditingTask(null);
    } else {
      addTask(data);
    }
  };

  return (
    <section className={styles.desktopWorkspace}>
      <div className={styles.mainColumn}>
        <header className={styles.desktopHeader}>
          <div>
            <h1 className={styles.title}>Черга відключень · Справи</h1>
            <p className={styles.subtitle}>
              Усього: {counts.total} · Активних: {counts.active} · Виконаних:{' '}
              {counts.completed}
            </p>
          </div>
        </header>

        <div className={styles.toolbar}>
          <div className={styles.statusTabs}>
            <button
              type="button"
              className={`${styles.statusTab} ${
                statusFilter === 'active' ? styles.statusTabActive : ''
              }`}
              onClick={() => setStatusFilter('active')}
            >
              Активні <span className={styles.tabBadge}>{counts.active}</span>
            </button>
            <button
              type="button"
              className={`${styles.statusTab} ${
                statusFilter === 'completed' ? styles.statusTabActive : ''
              }`}
              onClick={() => setStatusFilter('completed')}
            >
              Виконані <span className={styles.tabBadge}>{counts.completed}</span>
            </button>
          </div>

          <div className={styles.chipsRow}>
            {FILTER_CHIPS.map((chip) => (
              <button
                key={chip.value}
                type="button"
                className={`${styles.filterPill} ${
                  tagFilter === chip.value ? styles.filterPillActive : ''
                }`}
                onClick={() => setTagFilter(chip.value)}
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.windowBanner}>
          <span className={styles.greenDot} />
          <strong>12:00 – 16:00</strong>
          <span>· світло є</span>
        </div>

        {filteredTasks.length > 0 ? (
          <div className={styles.list}>
            {filteredTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                isEditing={editingTask?.id === task.id}
                onToggle={toggleTaskStatus}
                onEdit={handleSelectEdit}
                onDelete={deleteTaskWithUndo}
              />
            ))}
          </div>
        ) : (
          <div className={styles.emptyBox}>
            <div className={styles.emptyGlyph}>⚡</div>
            <h3>
              {tasks.length === 0
                ? 'Список справ поки порожній'
                : 'За вибраними фільтрами справ немає'}
            </h3>
            <p>
              {tasks.length === 0
                ? 'Створіть першу справу у формі праворуч та вкажіть, чи потрібне світло або інтернет.'
                : 'Спробуйте змінити тег або перемкнути статус.'}
            </p>
            {tasks.length === 0 && (
              <button
                type="button"
                className={styles.goldSubmitBtn}
                onClick={focusFormInput}
              >
                Створити першу справу
              </button>
            )}
          </div>
        )}
      </div>

      <aside className={styles.sideColumn}>
        <TaskFormPanel
          editingTask={editingTask}
          onCancelEdit={handleCancelEdit}
          onSave={handleSaveTask}
        />
      </aside>

      {lastDeletedTask && (
        <div className={styles.undoBar}>
          <span>Видалено «{lastDeletedTask.title}»</span>
          <button type="button" onClick={undoDelete}>
            Повернути
          </button>
        </div>
      )}
    </section>
  );
}
