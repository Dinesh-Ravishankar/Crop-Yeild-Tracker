import { useState } from 'react';
import { motion } from 'framer-motion';
import { SAMPLE_RECORDS, getTotalInvestment, getNetProfit, getGrossRevenue, getProfitMargin } from '../data/cropData';
import type { CropRecord } from '../types';
import { TableProperties } from 'lucide-react';

const fmt = (n: number) => `₹ ${n.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

export default function AllRecords() {
  const [records] = useState<CropRecord[]>(SAMPLE_RECORDS);

  return (
    <div className="space-y-6 animate-in">
      <div>
        <h1 className="text-3xl font-bold text-text-primary flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-brand-subtle text-brand flex items-center justify-center">
            <TableProperties size={20} />
          </span>
          All Records
        </h1>
        <p className="text-text-secondary mt-1">{records.length} seasonal entries found</p>
      </div>
      <div className="glass-card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-neutral-bg3/60">
                {['Season','Crop','Area (ac)','Irrigation','Soil','Investment','Revenue','Net P/L','Margin %'].map(h => (
                  <th key={h} className="px-5 py-4 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {records.map(r => {
                const inv = getTotalInvestment(r);
                const rev = getGrossRevenue(r);
                const profit = getNetProfit(r);
                const margin = getProfitMargin(r);
                const isProfit = profit >= 0;
                return (
                  <motion.tr
                    key={r.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-neutral-bg3/50 transition-colors"
                  >
                    <td className="px-5 py-4 text-text-secondary">{r.season}</td>
                    <td className="px-5 py-4 font-semibold text-text-primary">{r.cropName}</td>
                    <td className="px-5 py-4 text-text-secondary">{r.landAreaAcres.toFixed(1)}</td>
                    <td className="px-5 py-4 text-text-secondary">{r.irrigationType}</td>
                    <td className="px-5 py-4 text-text-secondary">{r.soilType}</td>
                    <td className="px-5 py-4 text-text-secondary">{fmt(inv)}</td>
                    <td className="px-5 py-4 text-status-info">{fmt(rev)}</td>
                    <td className={`px-5 py-4 font-bold ${isProfit ? 'text-status-success' : 'text-status-error'}`}>
                      {isProfit ? '+' : ''}{fmt(profit)}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${isProfit ? 'bg-brand-subtle text-brand' : 'bg-red-500/10 text-status-error'}`}>
                        {margin.toFixed(1)}%
                      </span>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
