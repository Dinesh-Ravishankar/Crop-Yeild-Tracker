import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, CalendarRange, FlaskConical, Save, Scale, ShieldAlert, TrendingUp } from 'lucide-react';
import { CROP_BENCHMARKS } from '../data/cropData';
import {
  deleteFarmTwinScenario,
  loadSavedFarmTwinScenarios,
  recommendScenarios,
  saveFarmTwinScenario,
  scenarioSummaryStats,
  simulateFarmTwin,
} from '../data/farmTwin';
import type {
  FarmTwinScenario,
  IrrigationMode,
  RiskTolerance,
  SavedFarmTwinScenario,
  WeatherCondition,
} from '../types';

const fmtCurrency = (n: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(n);
const fmtNumber = (n: number) => n.toLocaleString('en-IN', { maximumFractionDigits: 2 });

const seasons = ['Any', 'Winter', 'Summer', 'Monsoon', 'Spring', 'Yearly'];
const irrigationModes: IrrigationMode[] = ['Canal', 'Drip', 'Sprinkler', 'Rainfed', 'Borewell'];
const weatherModes: WeatherCondition[] = ['Dry', 'Normal', 'Wet'];
const riskModes: RiskTolerance[] = ['Low', 'Medium', 'High'];

type ForecastView = 'Best' | 'Base' | 'Worst';

export default function PortfolioOptimizerPage() {
  const [scenarioName, setScenarioName] = useState('Twin Scenario A');
  const [totalAcres, setTotalAcres] = useState(50);
  const [budget, setBudget] = useState(500000);
  const [season, setSeason] = useState('Winter');
  const [irrigationMode, setIrrigationMode] = useState<IrrigationMode>('Drip');
  const [weatherCondition, setWeatherCondition] = useState<WeatherCondition>('Normal');
  const [riskTolerance, setRiskTolerance] = useState<RiskTolerance>('Medium');
  const [cropMix, setCropMix] = useState<Array<{ cropName: string; acres: number }>>([
    { cropName: 'Wheat', acres: 25 },
    { cropName: 'Potato', acres: 25 },
  ]);

  const [validationMessage, setValidationMessage] = useState('');
  const [current, setCurrent] = useState<SavedFarmTwinScenario | null>(null);
  const [saved, setSaved] = useState<SavedFarmTwinScenario[]>([]);
  const [selectedCompareIds, setSelectedCompareIds] = useState<string[]>([]);
  const [forecastView, setForecastView] = useState<ForecastView>('Base');

  useEffect(() => {
    setSaved(loadSavedFarmTwinScenarios());
  }, []);

  const acresUsed = useMemo(() => cropMix.reduce((sum, m) => sum + (Number.isFinite(m.acres) ? m.acres : 0), 0), [cropMix]);
  const acresDelta = totalAcres - acresUsed;

  const selectedComparisons = useMemo(
    () => saved.filter((s) => selectedCompareIds.includes(s.scenario.id)).slice(0, 3),
    [saved, selectedCompareIds]
  );

  const comparison = useMemo(() => recommendScenarios(selectedComparisons), [selectedComparisons]);
  const summary = useMemo(() => scenarioSummaryStats(saved), [saved]);

  const runSimulation = () => {
    if (totalAcres <= 0 || budget <= 0) {
      setValidationMessage('Total acres and budget must be greater than 0.');
      return;
    }
    if (cropMix.length === 0) {
      setValidationMessage('Please add at least one crop to the mix.');
      return;
    }
    if (cropMix.some((m) => m.acres <= 0)) {
      setValidationMessage('Each crop mix entry must have acres greater than 0.');
      return;
    }
    if (acresUsed > totalAcres) {
      setValidationMessage('Crop mix acres exceed total available acres.');
      return;
    }

    setValidationMessage('');
    const scenario: FarmTwinScenario = {
      id: `scn-${Date.now()}`,
      name: scenarioName.trim() || `Scenario ${new Date().toLocaleTimeString()}`,
      totalAcres,
      budget,
      season,
      irrigationMode,
      weatherCondition,
      riskTolerance,
      cropMix,
      createdAt: new Date().toISOString(),
    };

    const result = simulateFarmTwin(scenario);
    setCurrent({ scenario, result });
    setForecastView('Base');
  };

  const saveCurrent = () => {
    if (!current) return;
    saveFarmTwinScenario(current);
    const refreshed = loadSavedFarmTwinScenarios();
    setSaved(refreshed);
  };

  const removeSaved = (id: string) => {
    deleteFarmTwinScenario(id);
    const refreshed = loadSavedFarmTwinScenarios();
    setSaved(refreshed);
    setSelectedCompareIds((prev) => prev.filter((x) => x !== id));
  };

  const toggleCompare = (id: string) => {
    setSelectedCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return prev;
      return [...prev, id];
    });
  };

  const updateMix = (index: number, next: Partial<{ cropName: string; acres: number }>) => {
    setCropMix((prev) => prev.map((m, i) => (i === index ? { ...m, ...next } : m)));
  };

  const addMixRow = () => {
    const firstCrop = Object.keys(CROP_BENCHMARKS)[0] || 'Wheat';
    setCropMix((prev) => [...prev, { cropName: firstCrop, acres: 5 }]);
  };

  const removeMixRow = (index: number) => {
    setCropMix((prev) => prev.filter((_, i) => i !== index));
  };

  const activeForecast = current
    ? forecastView === 'Best'
      ? current.result.best
      : forecastView === 'Worst'
        ? current.result.worst
        : current.result.base
    : null;

  return (
    <div className="space-y-6 animate-in">
      <div>
        <h1 className="text-3xl font-bold text-text-primary flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-brand-subtle text-brand flex items-center justify-center">
            <FlaskConical size={20} />
          </span>
          Autonomous Farm Twin
        </h1>
        <p className="text-text-secondary mt-1">What-if simulation with forecast, risk radar, weekly action plan and scenario comparison</p>
      </div>

      <div className="glass-card p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <label className="space-y-1">
            <span className="text-sm text-text-secondary">Scenario Name</span>
            <input value={scenarioName} onChange={(e) => setScenarioName(e.target.value)} className="input-field" />
          </label>
          <label className="space-y-1">
            <span className="text-sm text-text-secondary">Total Acres</span>
            <input type="number" min={0} value={totalAcres} onChange={(e) => setTotalAcres(Number(e.target.value) || 0)} className="input-field" />
          </label>
          <label className="space-y-1">
            <span className="text-sm text-text-secondary">Budget</span>
            <input type="number" min={0} value={budget} onChange={(e) => setBudget(Number(e.target.value) || 0)} className="input-field" />
          </label>
          <label className="space-y-1">
            <span className="text-sm text-text-secondary">Season</span>
            <select value={season} onChange={(e) => setSeason(e.target.value)} className="input-field">
              {seasons.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-sm text-text-secondary">Irrigation</span>
            <select value={irrigationMode} onChange={(e) => setIrrigationMode(e.target.value as IrrigationMode)} className="input-field">
              {irrigationModes.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-sm text-text-secondary">Weather</span>
            <select value={weatherCondition} onChange={(e) => setWeatherCondition(e.target.value as WeatherCondition)} className="input-field">
              {weatherModes.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-sm text-text-secondary">Risk Tolerance</span>
            <select value={riskTolerance} onChange={(e) => setRiskTolerance(e.target.value as RiskTolerance)} className="input-field">
              {riskModes.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </label>
          <div className="space-y-1">
            <span className="text-sm text-text-secondary">Acre Utilization</span>
            <div className="input-field flex items-center justify-between">
              <span>{fmtNumber(acresUsed)} / {fmtNumber(totalAcres)}</span>
              <span className={acresDelta < 0 ? 'text-status-error' : 'text-text-secondary'}>
                {acresDelta < 0 ? `${fmtNumber(Math.abs(acresDelta))} over` : `${fmtNumber(acresDelta)} left`}
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-text-primary">Crop Mix</h2>
            <button type="button" onClick={addMixRow} className="btn-secondary">Add Crop</button>
          </div>
          <div className="space-y-2">
            {cropMix.map((entry, idx) => (
              <div key={`${entry.cropName}-${idx}`} className="grid grid-cols-1 md:grid-cols-[1.5fr_1fr_auto] gap-2">
                <select value={entry.cropName} onChange={(e) => updateMix(idx, { cropName: e.target.value })} className="input-field">
                  {Object.keys(CROP_BENCHMARKS).map((crop) => <option key={crop} value={crop}>{crop}</option>)}
                </select>
                <input
                  type="number"
                  min={0}
                  value={entry.acres}
                  onChange={(e) => updateMix(idx, { acres: Number(e.target.value) || 0 })}
                  className="input-field"
                  placeholder="Acres"
                />
                <button type="button" onClick={() => removeMixRow(idx)} className="btn-secondary">Remove</button>
              </div>
            ))}
          </div>
        </div>

        {validationMessage && (
          <div className="rounded-lg border border-status-error/40 bg-status-error/10 px-4 py-2 text-sm text-status-error">
            {validationMessage}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={runSimulation} className="btn-primary">Run Farm Twin</button>
          <button type="button" onClick={saveCurrent} className="btn-secondary" disabled={!current}>Save Scenario</button>
        </div>
      </div>

      {!current ? (
        <div className="glass-card p-6 border border-status-info/40">
          <p className="text-text-secondary">Run the simulation to see forecast, risk radar, and weekly action plan.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
            {[
              { label: 'Base Profit', value: fmtCurrency(current.result.base.profit), tone: 'text-status-success' },
              { label: 'Best Profit', value: fmtCurrency(current.result.best.profit), tone: 'text-brand' },
              { label: 'Worst Profit', value: fmtCurrency(current.result.worst.profit), tone: 'text-status-error' },
              { label: 'Confidence', value: `${current.result.confidence.toFixed(0)}%`, tone: 'text-status-info' },
              { label: 'Twin Score', value: `${current.result.totalScore.toFixed(1)}/100`, tone: 'text-text-primary' },
            ].map((card, i) => (
              <motion.div
                key={card.label}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="stat-card"
              >
                <p className="text-xs text-text-muted uppercase tracking-wider">{card.label}</p>
                <p className={`text-xl font-bold mt-2 ${card.tone}`}>{card.value}</p>
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            <div className="glass-card p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-text-primary flex items-center gap-2">
                  <TrendingUp size={18} className="text-brand" />
                  Forecast Range
                </h2>
                <div className="flex gap-2">
                  {(['Best', 'Base', 'Worst'] as ForecastView[]).map((view) => (
                    <button
                      key={view}
                      type="button"
                      onClick={() => setForecastView(view)}
                      className={forecastView === view ? 'btn-primary' : 'btn-secondary'}
                    >
                      {view}
                    </button>
                  ))}
                </div>
              </div>

              {activeForecast && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="glass-panel rounded-lg p-3">
                    <p className="text-text-muted text-xs">Yield</p>
                    <p className="font-semibold text-text-primary">{fmtNumber(activeForecast.yieldKg)} kg</p>
                  </div>
                  <div className="glass-panel rounded-lg p-3">
                    <p className="text-text-muted text-xs">Revenue</p>
                    <p className="font-semibold text-text-primary">{fmtCurrency(activeForecast.revenue)}</p>
                  </div>
                  <div className="glass-panel rounded-lg p-3">
                    <p className="text-text-muted text-xs">Cost</p>
                    <p className="font-semibold text-text-primary">{fmtCurrency(activeForecast.cost)}</p>
                  </div>
                  <div className="glass-panel rounded-lg p-3">
                    <p className="text-text-muted text-xs">Profit / Margin</p>
                    <p className="font-semibold text-text-primary">{fmtCurrency(activeForecast.profit)} • {activeForecast.margin.toFixed(1)}%</p>
                  </div>
                </div>
              )}

              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div className="glass-panel rounded-lg p-3">
                  <p className="text-text-muted">Budget Fit Index</p>
                  <p className="font-semibold text-text-primary">{(current.result.scoreBreakdown.budgetFitIndex * 100).toFixed(1)}%</p>
                </div>
                <div className="glass-panel rounded-lg p-3">
                  <p className="text-text-muted">Stability Index</p>
                  <p className="font-semibold text-text-primary">{(current.result.scoreBreakdown.stabilityIndex * 100).toFixed(1)}%</p>
                </div>
              </div>
            </div>

            <div className="glass-card p-6">
              <h2 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
                <ShieldAlert size={18} className="text-brand" />
                Risk Radar
              </h2>
              <div className="space-y-3">
                {current.result.riskAlerts.map((alert, idx) => (
                  <div
                    key={`${alert.title}-${idx}`}
                    className={`rounded-lg border px-4 py-3 ${
                      alert.level === 'high'
                        ? 'border-status-error/40 bg-status-error/10'
                        : alert.level === 'medium'
                          ? 'border-status-warning/40 bg-status-warning/10'
                          : 'border-status-info/40 bg-status-info/10'
                    }`}
                  >
                    <p className="font-semibold text-text-primary">{alert.title}</p>
                    <p className="text-sm text-text-secondary mt-1">{alert.message}</p>
                    <p className="text-sm text-text-primary mt-2">Mitigation: {alert.mitigation}</p>
                    <p className="text-xs text-text-muted mt-1">Impact: {alert.impact}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="glass-card p-6">
            <h2 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
              <CalendarRange size={18} className="text-brand" />
              Weekly Action Planner
            </h2>
            <div className="space-y-3">
              {current.result.timeline.map((step) => (
                <div key={`${step.week}-${step.task}`} className="flex items-start gap-3 rounded-lg border border-border-subtle p-3">
                  <div className="w-16 shrink-0 rounded-md bg-brand-subtle text-brand text-sm font-semibold text-center py-1">
                    W{step.week}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-text-primary">{step.task}</p>
                    <p className="text-sm text-text-secondary">{step.details}</p>
                  </div>
                  <div className="text-xs text-text-muted shrink-0">{step.costImpactPercent}% cost load</div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      <div className="glass-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-text-primary flex items-center gap-2">
            <Scale size={18} className="text-brand" />
            Scenario Vault & Comparison
          </h2>
          <div className="text-sm text-text-secondary flex items-center gap-4">
            <span className="inline-flex items-center gap-1"><Save size={14} /> Saved: {saved.length}</span>
            <span className="inline-flex items-center gap-1"><TrendingUp size={14} /> Best score: {summary.bestScore.toFixed(1)}</span>
            <span className="inline-flex items-center gap-1"><AlertTriangle size={14} /> Min alerts: {summary.minRiskAlerts}</span>
          </div>
        </div>

        {saved.length === 0 ? (
          <p className="text-text-secondary text-sm">No saved scenarios yet. Run and save at least one scenario.</p>
        ) : (
          <>
            <div className="space-y-2">
              {saved.map((entry) => (
                <div key={entry.scenario.id} className="rounded-lg border border-border-subtle p-3 flex flex-wrap items-center justify-between gap-3">
                  <label className="flex items-center gap-2 text-sm text-text-primary">
                    <input
                      type="checkbox"
                      checked={selectedCompareIds.includes(entry.scenario.id)}
                      onChange={() => toggleCompare(entry.scenario.id)}
                    />
                    {entry.scenario.name}
                  </label>
                  <div className="text-xs text-text-muted">
                    Score {entry.result.totalScore.toFixed(1)} • Profit {fmtCurrency(entry.result.base.profit)}
                  </div>
                  <button type="button" className="btn-secondary" onClick={() => removeSaved(entry.scenario.id)}>Delete</button>
                </div>
              ))}
            </div>

            {selectedComparisons.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-text-muted border-b border-border-subtle">
                      <th className="py-2 pr-3">Scenario</th>
                      <th className="py-2 pr-3">Base Profit</th>
                      <th className="py-2 pr-3">Worst Profit</th>
                      <th className="py-2 pr-3">Risk Alerts</th>
                      <th className="py-2">Twin Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparison.sorted.map((entry) => (
                      <tr key={entry.scenario.id} className="border-b border-border-subtle/50">
                        <td className="py-2 pr-3 font-medium text-text-primary">
                          {entry.scenario.name}
                          {comparison.recommendedId === entry.scenario.id && (
                            <span className="ml-2 rounded bg-brand-subtle px-2 py-0.5 text-xs text-brand">Recommended</span>
                          )}
                        </td>
                        <td className="py-2 pr-3">{fmtCurrency(entry.result.base.profit)}</td>
                        <td className="py-2 pr-3">{fmtCurrency(entry.result.worst.profit)}</td>
                        <td className="py-2 pr-3">{entry.result.riskAlerts.length}</td>
                        <td className="py-2 font-semibold">{entry.result.totalScore.toFixed(1)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

