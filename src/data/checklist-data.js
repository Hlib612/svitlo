
export const DEFAULT_ITEMS = [
    { id: "powerbank",  text: "Зарядити павербанк" },
    { id: "water",      text: "Набрати воду" },
    { id: "phone",      text: "Зарядити телефон" },
    { id: "offline",    text: "Завантажити  офлайн" },
    { id: "flashlight", text: "Підготувати ліхтарик" },
  
   
  ].map(item => ({ ...item, done: false, isDefault: true }));
  
  
  export const createInitialState = () => structuredClone(DEFAULT_ITEMS);
  

  export const toggleItem = (items, id) =>
    items.map(i => (i.id === id ? { ...i, done: !i.done } : i));
  

  export const addItem = (items, text) => {
    const clean = text.trim();
    if (!clean) return items;
    return [...items, { id: crypto.randomUUID(), text: clean, done: false, isDefault: false }];
  };
  
  
  export const editItem = (items, id, text) =>
    items.map(i => (i.id === id && text.trim() ? { ...i, text: text.trim() } : i));
  

  export const removeItem = (items, id) => items.filter(i => i.id !== id);
  
  
  export const resetChecklist = items => items.map(i => ({ ...i, done: false }));
  
  
  export const restoreDefaults = items => {
    const existing = new Set(items.map(i => i.id));
    const missing = DEFAULT_ITEMS.filter(d => !existing.has(d.id));
    return [...items, ...missing];
  };
  

  export const getProgress = items => {
    const done = items.filter(i => i.done).length;
    const total = items.length;
    return { done, total, percent: total ? Math.round((done / total) * 100) : 0 };
  };