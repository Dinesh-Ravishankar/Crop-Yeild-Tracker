import type { FC, ReactNode } from 'react';
import { Sidebar } from './Sidebar';
import { motion } from 'framer-motion';

interface AppShellProps { children: ReactNode; }

export const AppShell: FC<AppShellProps> = ({ children }) => (
  <div className="flex min-h-screen">
    <Sidebar />
    <main className="flex-1 ml-60 overflow-auto">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="p-8 max-w-7xl mx-auto"
      >
        {children}
      </motion.div>
    </main>
  </div>
);
