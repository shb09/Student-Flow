import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import TaskList from './TaskList';
import KanbanTaskBoard from './KanbanTaskBoard';
import './tasks.css';

const TABS = [
  { key: 'list', label: 'List View', icon: '📋' },
  { key: 'kanban', label: 'Kanban Board', icon: '📊' },
];

export default function TasksPage() {
  const [activeTab, setActiveTab] = useState('list');

  return (
    <motion.div className="task-page-maximal" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      {/* Maximalist animated bg */}
      <div className="task-maximal-bg">
        <div className="task-maximal-blob task-maximal-blob-1" />
        <div className="task-maximal-blob task-maximal-blob-2" />
        <div className="task-maximal-blob task-maximal-blob-3" />
      </div>

      <div className="task-maximal-content">
        {/* Tab bar */}
        <div className="task-maximal-tabs">
          {TABS.map(tab => (
            <motion.button key={tab.key} whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }}
              onClick={() => setActiveTab(tab.key)}
              className={`task-maximal-tab ${activeTab === tab.key ? 'active' : ''}`}>
              <span>{tab.icon}</span> {tab.label}
            </motion.button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={activeTab} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}>
            {activeTab === 'list' ? <TaskList /> : <KanbanTaskBoard />}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
