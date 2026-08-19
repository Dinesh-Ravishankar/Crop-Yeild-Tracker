import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SAMPLE_RECORDS, getTotalInvestment, getNetProfit } from '../data/cropData';
import type { CropRecord } from '../types';
import { Trash2 } from 'lucide-react';

const fmt = (n: number) => `₹ ${n.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

export default function DeleteRecord() {
  const [records, setRecords] = useState<CropRecord[]>(SAMPLE_RECORDS);
  const [confirm, setConfirm] = useState<string | null>(null);

  const handleDelete = (id: string) => {
    setRecords(prev => prev.filter(r => r.id !== id));
    setConfirm(null);
  };

  return (
    <div className="space-y-6 animate-in max-w-3xl">
      <div>
        <h1 className="text-3xl font-bold text-text-primary flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-brand-subtle text-brand flex items-center justify-center">
            <Trash2 size={20} />
          </span>
          Delete Record
        </h1>
        <p className="text-text-secondary mt-1">{records.length} records available</p>
      </div>
      <div className="space-y-3">
        <AnimatePresence>
          {records.map((r) => (
            <motion.div
              key={r.id}
              layout
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20, height: 0, marginBottom: 0 }}
              className="glass-card p-4 flex items-center justify-between gap-4"
            >
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-text-primary">{r.cropName}
                  <span className="text-text-muted font-normal text-sm ml-2">— {r.season}</span>
                </p>
                <p className="text-xs text-text-muted mt-0.5">
                  {r.landAreaAcres} acres • {r.irrigationType} • {r.soilType}
                </p>
                <p className="text-sm text-text-muted mt-0.5">
                  Investment: {fmt(getTotalInvestment(r))} &nbsp;|&nbsp;
                  Profit: <span className={getNetProfit(r) >= 0 ? 'text-status-success' : 'text-status-error'}>
                    {fmt(getNetProfit(r))}
                  </span>
                </p>
              </div>
              {confirm === r.id ? (
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs text-status-error font-medium">Confirm?</span>
                  <button onClick={() => handleDelete(r.id)}
                    className="px-3 py-1.5 text-xs bg-red-500/20 border border-red-500/30 text-status-error rounded-lg hover:bg-red-500/30 transition-all">
                    Yes, Delete
                  </button>
                  <button onClick={() => setConfirm(null)}
                    className="px-3 py-1.5 text-xs btn-secondary rounded-lg text-xs">
                    Cancel
                  </button>
                </div>
              ) : (
                <button onClick={() => setConfirm(r.id)}
                  className="p-2 rounded-lg text-text-muted hover:text-status-error hover:bg-red-500/10 transition-all shrink-0">
                  <Trash2 size={18} />
                </button>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
        {records.length === 0 && (
          <div className="glass-card p-10 text-center text-text-muted">No records remaining.</div>
        )}
      </div>
    </div>
  );
}
