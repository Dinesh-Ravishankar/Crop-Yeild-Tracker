import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { PlusCircle, CheckCircle2 } from 'lucide-react';

interface FormState {
  season: string; cropName: string;
  landAreaAcres: string; irrigationType: string; soilType: string;
  seedCost: string; fertilizerCost: string; laborCost: string; miscCost: string;
  pesticideCost: string;
  yieldKg: string; sellingPricePerKg: string;
}

const INITIAL: FormState = {
  season: '',
  cropName: '',
  landAreaAcres: '',
  irrigationType: '',
  soilType: '',
  seedCost: '',
  fertilizerCost: '',
  pesticideCost: '',
  laborCost: '',
  miscCost: '',
  yieldKg: '',
  sellingPricePerKg: '',
};

const CROPS = ['Wheat', 'Rice', 'Corn', 'Soybean', 'Potato', 'Cotton', 'Sugarcane', 'Other'];
const SEASONS = ['Winter 2024', 'Monsoon 2024', 'Summer 2024', 'Spring 2024', 'Yearly 2024'];
const IRRIGATION_TYPES = ['Canal', 'Drip', 'Sprinkler', 'Rainfed', 'Borewell'];
const SOIL_TYPES = ['Loamy', 'Clay', 'Sandy', 'Silty', 'Sandy Loam', 'Black Soil'];

const fmt = (n: number) => `₹ ${n.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
const toNum = (s: string) => parseFloat(s) || 0;

export default function AddRecord() {
  const [form, setForm] = useState<FormState>(INITIAL);
  const [saved, setSaved] = useState(false);

  const set = (field: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(prev => ({ ...prev, [field]: e.target.value }));

  const investment = toNum(form.seedCost) + toNum(form.fertilizerCost) + toNum(form.pesticideCost) + toNum(form.laborCost) + toNum(form.miscCost);
  const revenue = toNum(form.yieldKg) * toNum(form.sellingPricePerKg);
  const profit = revenue - investment;

  const handleSave = () => {
    if (!form.season || !form.cropName) return;
    setSaved(true);
    setTimeout(() => { setSaved(false); setForm(INITIAL); }, 2500);
  };

  return (
    <div className="space-y-6 animate-in max-w-3xl">
      <div>
        <h1 className="text-3xl font-bold text-text-primary flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-brand-subtle text-brand flex items-center justify-center">
            <PlusCircle size={20} />
          </span>
          Add New Record
        </h1>
        <p className="text-text-secondary mt-1">Log a new seasonal crop entry</p>
      </div>

      {saved && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="bg-brand-subtle border border-brand/30 text-brand rounded-xl px-5 py-3 text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 size={16} />
          Record saved successfully.
        </motion.div>
      )}

      <div className="glass-card p-6 space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-text-muted uppercase tracking-wider font-medium block mb-1.5">Season</label>
            <select value={form.season} onChange={set('season')} className="input-field">
              <option value="">Select season...</option>
              {SEASONS.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-text-muted uppercase tracking-wider font-medium block mb-1.5">Crop Name</label>
            <select value={form.cropName} onChange={set('cropName')} className="input-field">
              <option value="">Select crop...</option>
              {CROPS.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-text-secondary mb-3 uppercase tracking-wider">Crop Details</h3>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="text-xs text-text-muted block mb-1.5">Land Area (acres)</label>
              <input type="number" min="0" value={form.landAreaAcres} onChange={set('landAreaAcres')} placeholder="0.0" className="input-field" />
            </div>
            <div>
              <label className="text-xs text-text-muted block mb-1.5">Irrigation Type</label>
              <select value={form.irrigationType} onChange={set('irrigationType')} className="input-field">
                <option value="">Select type...</option>
                {IRRIGATION_TYPES.map(i => <option key={i}>{i}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-text-muted block mb-1.5">Soil Type</label>
              <select value={form.soilType} onChange={set('soilType')} className="input-field">
                <option value="">Select type...</option>
                {SOIL_TYPES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-text-secondary mb-3 uppercase tracking-wider">Cost Breakdown (₹)</h3>
          <div className="grid grid-cols-2 gap-4">
            {[['seedCost','Seed Cost'],['fertilizerCost','Fertilizer Cost'],['pesticideCost','Pesticide Cost'],['laborCost','Labor Cost'],['miscCost','Misc Cost']].map(([field, label]) => (
              <div key={field}>
                <label className="text-xs text-text-muted block mb-1.5">{label}</label>
                <input type="number" min="0" value={form[field as keyof FormState]} onChange={set(field as keyof FormState)}
                  placeholder="0.00" className="input-field" />
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-text-secondary mb-3 uppercase tracking-wider">Yield & Pricing</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-text-muted block mb-1.5">Actual Yield (kg)</label>
              <input type="number" min="0" value={form.yieldKg} onChange={set('yieldKg')} placeholder="0" className="input-field" />
            </div>
            <div>
              <label className="text-xs text-text-muted block mb-1.5">Selling Price per kg (₹)</label>
              <input type="number" min="0" value={form.sellingPricePerKg} onChange={set('sellingPricePerKg')} placeholder="0.00" className="input-field" />
            </div>
          </div>
        </div>

        {/* Live Preview */}
        {investment > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-xl border border-border bg-neutral-bg3/60 p-4">
            <p className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-3">Live Preview</p>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-xs text-text-muted">Investment</p>
                <p className="text-lg font-bold text-status-warning">{fmt(investment)}</p>
              </div>
              <div>
                <p className="text-xs text-text-muted">Revenue</p>
                <p className="text-lg font-bold text-status-info">{fmt(revenue)}</p>
              </div>
              <div>
                <p className="text-xs text-text-muted">Net Profit</p>
                <p className={`text-lg font-bold ${profit >= 0 ? 'text-status-success' : 'text-status-error'}`}>
                  {profit >= 0 ? '+' : ''}{fmt(profit)}
                </p>
              </div>
            </div>
          </motion.div>
        )}

        <div className="flex gap-3 pt-2">
          <button onClick={handleSave} className="btn-primary">Save Record</button>
          <button onClick={() => setForm(INITIAL)} className="btn-secondary">Clear</button>
        </div>
      </div>
    </div>
  );
}
