import { motion } from 'framer-motion';
import { SAMPLE_RECORDS, buildAnalytics, getTotalInvestment, getNetProfit, getGrossRevenue } from '../data/cropData';
import { ChartPie, Sprout, Award } from 'lucide-react';

const fmt = (n: number) => `₹ ${n.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

export default function Analytics() {
  const analytics = buildAnalytics(SAMPLE_RECORDS);
  const profitRatio = analytics.totalRevenue > 0
    ? (analytics.totalNetProfit / analytics.totalRevenue) * 100
    : 0;

  // Per-crop breakdown
  const cropMap: Record<string, { investment: number; revenue: number; profit: number; count: number }> = {};
  SAMPLE_RECORDS.forEach(r => {
    const c = cropMap[r.cropName] ?? { investment: 0, revenue: 0, profit: 0, count: 0 };
    c.investment += getTotalInvestment(r);
    c.revenue += getGrossRevenue(r);
    c.profit += getNetProfit(r);
    c.count += 1;
    cropMap[r.cropName] = c;
  });

  return (
    <div className="space-y-6 animate-in">
      <div>
        <h1 className="text-3xl font-bold text-text-primary flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-brand-subtle text-brand flex items-center justify-center">
            <ChartPie size={20} />
          </span>
          Analytics & Insights
        </h1>
        <p className="text-text-secondary mt-1">Seasonal performance breakdown</p>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {[
          { label: 'Total Investment', value: fmt(analytics.totalInvestment), color: 'text-status-warning' },
          { label: 'Total Revenue', value: fmt(analytics.totalRevenue), color: 'text-status-info' },
          { label: 'Net Profit', value: fmt(analytics.totalNetProfit), color: 'text-status-success' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <p className="text-xs text-text-muted uppercase tracking-wider">{s.label}</p>
            <p className={`text-2xl font-bold mt-2 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Profit Ratio Bar */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-semibold text-text-secondary uppercase tracking-wider">Overall Profit Ratio</p>
          <span className="text-brand font-bold text-lg">{profitRatio.toFixed(1)}%</span>
        </div>
        <div className="h-3 bg-neutral-bg4 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(profitRatio, 100)}%` }}
            transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
            className="h-full bg-gradient-to-r from-brand to-brand-light rounded-full shadow-glow"
          />
        </div>
      </div>

      {/* Crop Breakdown */}
      <div className="glass-card p-6">
        <h2 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
          <Sprout size={18} className="text-brand" />
          Crop-wise Breakdown
        </h2>
        <div className="space-y-4">
          {Object.entries(cropMap).map(([crop, data], i) => {
            const maxProfit = Math.max(...Object.values(cropMap).map(c => c.profit));
            const pct = maxProfit > 0 ? (data.profit / maxProfit) * 100 : 0;
            const isBest = crop === analytics.mostProfitableCrop;
            return (
              <motion.div key={crop} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}>
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <span className="font-medium text-text-primary flex items-center gap-2">
                    {isBest && <Award size={14} className="text-brand" />}
                    {crop}
                  </span>
                  <span className={data.profit >= 0 ? 'text-status-success' : 'text-status-error'}>
                    {data.profit >= 0 ? '+' : ''}{fmt(data.profit)}
                  </span>
                </div>
                <div className="h-2 bg-neutral-bg4 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 + i * 0.1 }}
                    className={`h-full rounded-full ${isBest ? 'bg-brand shadow-glow' : 'bg-neutral-bg6'}`}
                  />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
