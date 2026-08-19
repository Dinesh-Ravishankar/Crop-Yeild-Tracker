import { motion } from 'framer-motion';
import { SAMPLE_RECORDS, buildAnalytics, getTotalInvestment, getNetProfit } from '../data/cropData';
import { TrendingUp, TrendingDown, Leaf, Database, LayoutDashboard, Award, TableProperties, Sprout } from 'lucide-react';

const fmt = (n: number) => `₹ ${n.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

const stagger = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

export default function Dashboard() {
  const analytics = buildAnalytics(SAMPLE_RECORDS);

  const stats = [
    { label: 'Total Records',    value: analytics.totalRecords,         icon: Database,    color: 'text-status-info',    suffix: '' },
    { label: 'Total Investment', value: analytics.totalInvestment,       icon: TrendingDown, color: 'text-status-warning', suffix: 'fmt' },
    { label: 'Total Revenue',    value: analytics.totalRevenue,          icon: TrendingUp,  color: 'text-status-success', suffix: 'fmt' },
    { label: 'Net Profit',       value: analytics.totalNetProfit,        icon: Leaf,        color: 'text-brand',          suffix: 'fmt' },
  ];

  return (
    <div className="space-y-8 animate-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-text-primary flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-brand-subtle text-brand flex items-center justify-center">
            <LayoutDashboard size={20} />
          </span>
          Dashboard
        </h1>
        <p className="text-text-secondary mt-1">Seasonal overview & financial snapshot</p>
      </div>

      {/* Stat Cards */}
      <motion.div variants={stagger} initial="hidden" animate="show" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map(({ label, value, icon: Icon, color, suffix }) => (
          <motion.div key={label} variants={item} className="stat-card">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-text-muted uppercase tracking-wider">{label}</span>
              <Icon size={18} className={color} />
            </div>
            <p className={`text-2xl font-bold mt-2 ${color}`}>
              {suffix === 'fmt' ? fmt(value as number) : value}
            </p>
          </motion.div>
        ))}
      </motion.div>

      {/* Most Profitable */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        className="glass-card p-6">
        <h2 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
          <Award size={18} className="text-brand" />
          Most Profitable Crop
        </h2>
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-xl bg-brand-subtle flex items-center justify-center">
            <Sprout size={24} className="text-brand" />
          </div>
          <div>
            <p className="text-2xl font-bold text-brand">{analytics.mostProfitableCrop}</p>
            <p className="text-text-secondary text-sm">Highest cumulative profit this season</p>
          </div>
        </div>
      </motion.div>

      {/* Recent Records */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="glass-card p-6">
        <h2 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
          <TableProperties size={18} className="text-brand" />
          Recent Records
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-text-muted border-b border-border">
                <th className="pb-3 text-left font-medium">Season</th>
                <th className="pb-3 text-left font-medium">Crop</th>
                <th className="pb-3 text-left font-medium">Details</th>
                <th className="pb-3 text-right font-medium">Investment</th>
                <th className="pb-3 text-right font-medium">Net Profit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {SAMPLE_RECORDS.slice(0, 5).map(r => {
                const profit = getNetProfit(r);
                return (
                  <tr key={r.id} className="hover:bg-neutral-bg3 transition-colors">
                    <td className="py-3 text-text-secondary">{r.season}</td>
                    <td className="py-3 font-medium text-text-primary">{r.cropName}</td>
                    <td className="py-3 text-text-secondary text-xs">{r.landAreaAcres} ac • {r.irrigationType}</td>
                    <td className="py-3 text-right text-text-secondary">{fmt(getTotalInvestment(r))}</td>
                    <td className={`py-3 text-right font-semibold ${profit >= 0 ? 'text-status-success' : 'text-status-error'}`}>
                      {profit >= 0 ? '+' : ''}{fmt(profit)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
