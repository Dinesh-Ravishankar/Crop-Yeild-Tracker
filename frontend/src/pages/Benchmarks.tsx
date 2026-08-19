import { motion } from 'framer-motion';
import { CROP_BENCHMARKS } from '../data/cropData';
import { BookOpenText } from 'lucide-react';

const fmt = (n: number) => `₹ ${n.toLocaleString('en-IN')}`;
const seasonColors: Record<string, string> = {
  Winter: 'bg-blue-500/10 text-blue-400',
  Monsoon: 'bg-cyan-500/10 text-cyan-400',
  Summer: 'bg-orange-500/10 text-orange-400',
  Spring: 'bg-pink-500/10 text-pink-400',
  Yearly: 'bg-purple-500/10 text-purple-400',
};

export default function Benchmarks() {
  return (
    <div className="space-y-6 animate-in">
      <div>
        <h1 className="text-3xl font-bold text-text-primary flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-brand-subtle text-brand flex items-center justify-center">
            <BookOpenText size={20} />
          </span>
          Crop Benchmarks
        </h1>
        <p className="text-text-secondary mt-1">Reference data from the built-in agricultural knowledge base</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {Object.entries(CROP_BENCHMARKS).map(([crop, data], i) => (
          <motion.div
            key={crop}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            className="glass-card p-5 hover:border-brand/30 transition-colors"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-text-primary">{crop}</h3>
              <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${seasonColors[data.primarySeason] ?? 'bg-neutral-bg4 text-text-muted'}`}>
                {data.primarySeason}
              </span>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-text-muted">Avg Yield/Acre</span>
                <span className="font-semibold text-status-info">{data.avgYieldPerAcre.toLocaleString()} kg</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-muted">Avg Cost/Acre</span>
                <span className="font-semibold text-status-warning">{fmt(data.avgCostPerAcre)}</span>
              </div>
              <div className="h-px bg-border-subtle" />
              <div className="flex justify-between text-sm">
                <span className="text-text-muted">Est. Revenue/Acre</span>
                <span className="font-bold text-brand">
                  {fmt(data.avgYieldPerAcre * 25)} {/* avg market rate */}
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
