import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend,
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  RadarChart, PolarGrid, PolarAngleAxis, Radar,
} from 'recharts';

/* ─── Quick-start dilemma templates ─── */
const TEMPLATES = [
  { icon: 'business_center', label: 'Corporate Whistleblowing', prompt: 'An employee discovers their company is violating environmental regulations but fears retaliation if they report it. What should they do?' },
  { icon: 'smart_toy', label: 'AI Bias in Hiring', prompt: 'Our AI recruitment tool shows a subtle demographic bias. Disabling it halts hiring for 3 weeks during peak season.' },
  { icon: 'health_and_safety', label: 'Medical Triage', prompt: 'A hospital has one ventilator left and two critical patients — a young child and an elderly community leader. How should they decide?' },
  { icon: 'shield', label: 'Data Privacy Trade-off', prompt: 'A tech company can improve user safety by scanning private messages, but this violates user privacy commitments.' },
];

const Dashboard = ({ history, onNewAnalysis, onAnalyze }) => {

  const [hoveredStat, setHoveredStat] = useState(null);

  const stats = useMemo(() => {
    if (!history || history.length === 0) {
      return { total: 0, avgRisk: 0, avgConf: 0, distribution: [], trend: [], radarData: [], heatmap: [], recentItems: [] };
    }

    let totalRisk = 0, totalConf = 0;
    const distCount = { Low: 0, Moderate: 0, Elevated: 0, High: 0, Critical: 0 };
    const trendData = [];
    const frameworkScores = { util: 0, deont: 0, virtue: 0 };
    const dayMap = {};

    const sorted = [...history].reverse();

    sorted.forEach((item, index) => {
      const risk = item.result?.ethicalRisk ?? 50;
      const conf = item.result?.confidenceScore ?? 50;
      totalRisk += risk;
      totalConf += conf;

      if (risk <= 20) distCount.Low++;
      else if (risk <= 45) distCount.Moderate++;
      else if (risk <= 65) distCount.Elevated++;
      else if (risk <= 85) distCount.High++;
      else distCount.Critical++;

      trendData.push({ name: `#${index + 1}`, risk, confidence: conf, title: item.title || 'Dilemma' });

      // Estimate framework engagement from text length
      const r = item.result || {};
      frameworkScores.util += (r.utilitarian?.length || 0);
      frameworkScores.deont += (r.deontological?.length || 0);
      frameworkScores.virtue += (r.virtue?.length || 0);

      // Heatmap
      const dateKey = item.id ? new Date(parseInt(item.id)).toLocaleDateString() : 'unknown';
      dayMap[dateKey] = (dayMap[dateKey] || 0) + 1;
    });

    const maxFw = Math.max(frameworkScores.util, frameworkScores.deont, frameworkScores.virtue, 1);
    const radarData = [
      { subject: 'Utilitarian', value: Math.round((frameworkScores.util / maxFw) * 100) },
      { subject: 'Deontological', value: Math.round((frameworkScores.deont / maxFw) * 100) },
      { subject: 'Virtue Ethics', value: Math.round((frameworkScores.virtue / maxFw) * 100) },
    ];

    const distribution = [
      { name: 'Low Risk', value: distCount.Low, color: '#22c55e' },
      { name: 'Moderate', value: distCount.Moderate, color: '#84cc16' },
      { name: 'Elevated', value: distCount.Elevated, color: '#eab308' },
      { name: 'High Risk', value: distCount.High, color: '#f97316' },
      { name: 'Critical', value: distCount.Critical, color: '#ef4444' },
    ].filter(d => d.value > 0);

    const heatmap = Object.entries(dayMap).map(([date, count]) => ({ date, count })).slice(-14);

    return {
      total: history.length,
      avgRisk: Math.round(totalRisk / history.length),
      avgConf: Math.round(totalConf / history.length),
      distribution,
      trend: trendData,
      radarData,
      heatmap,
      recentItems: history.slice(0, 3),
    };
  }, [history]);

  const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } };
  const card = { hidden: { y: 24, opacity: 0 }, show: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 260, damping: 22 } } };

  const ChartTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="p-3 rounded-xl shadow-2xl border text-xs" style={{ background: 'var(--surface-container-high)', borderColor: 'var(--outline-variant)' }}>
        <p className="font-bold" style={{ color: payload[0].payload.color || 'var(--primary)' }}>{payload[0].name}</p>
        <p style={{ color: 'var(--on-surface-variant)' }}>Count: {payload[0].value}</p>
      </div>
    );
  };

  const TrendTip = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="p-3 rounded-xl shadow-2xl border max-w-[200px] text-xs" style={{ background: 'var(--surface-container-high)', borderColor: 'var(--outline-variant)' }}>
        <p className="font-bold truncate mb-1" style={{ color: 'var(--on-surface)' }}>{payload[0].payload.title}</p>
        <p className="font-mono" style={{ color: 'var(--primary)' }}>Risk: {payload[0].payload.risk} · Conf: {payload[0].payload.confidence}</p>
      </div>
    );
  };

  /* ─── Empty State ─── */
  if (stats.total === 0) {
    return (
      <motion.div className="flex flex-col items-center justify-center py-16 text-center" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}>
        <motion.div className="w-28 h-28 rounded-full flex items-center justify-center mb-6 relative" style={{ background: 'var(--surface-container-high)', border: '2px dashed var(--outline-variant)' }}
          animate={{ rotate: [0, 5, -5, 0] }} transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }}>
          <span className="material-symbols-outlined text-5xl" style={{ color: 'var(--primary)', opacity: 0.4 }}>monitoring</span>
        </motion.div>
        <h2 className="text-3xl font-headline font-bold mb-2" style={{ color: 'var(--on-surface)' }}>Your Moral Compass</h2>
        <p className="text-sm max-w-md mb-4" style={{ color: 'var(--on-surface-variant)' }}>
          Start analysing ethical dilemmas to unlock powerful analytics — risk distribution, trend tracking, and framework coverage.
        </p>
        <p className="text-xs font-mono uppercase tracking-widest mb-8" style={{ color: 'var(--primary)' }}>or try a quick-start scenario below</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg">
          {TEMPLATES.map((t, i) => (
            <motion.button key={i} onClick={() => onAnalyze?.(t.prompt)} whileHover={{ scale: 1.03, y: -2 }} whileTap={{ scale: 0.97 }}
              className="p-4 rounded-2xl text-left flex items-start gap-3 transition-colors group"
              style={{ background: 'var(--surface-container-low)', border: '1px solid var(--outline-variant)' }}>
              <span className="material-symbols-outlined text-xl mt-0.5 transition-transform group-hover:scale-125 group-hover:rotate-[-8deg]" style={{ color: 'var(--primary)' }}>{t.icon}</span>
              <div>
                <p className="text-sm font-bold" style={{ color: 'var(--on-surface)' }}>{t.label}</p>
                <p className="text-xs line-clamp-2 mt-1" style={{ color: 'var(--on-surface-variant)' }}>{t.prompt}</p>
              </div>
            </motion.button>
          ))}
        </div>
      </motion.div>
    );
  }

  /* ─── Full Dashboard ─── */
  return (
    <motion.div className="w-full max-w-5xl mx-auto pb-20" variants={container} initial="hidden" animate="show">

      {/* Header */}
      <motion.div variants={card} className="mb-8">
        <h2 className="text-3xl md:text-4xl font-headline font-bold mb-1" style={{ color: 'var(--on-surface)' }}>
          Moral Compass <span style={{ color: 'var(--primary)' }}>Dashboard</span>
        </h2>
        <p className="text-xs font-mono uppercase tracking-widest" style={{ color: 'var(--on-surface-variant)' }}>Aggregate Intelligence · {stats.total} analyses</p>
      </motion.div>

      {/* ── Stat Cards ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Dilemmas', value: stats.total, icon: 'functions', color: 'var(--primary)' },
          { label: 'Avg Risk', value: stats.avgRisk, suffix: '/ 100', icon: 'vital_signs', color: stats.avgRisk > 65 ? 'var(--error)' : stats.avgRisk > 40 ? '#eab308' : '#22c55e' },
          { label: 'Avg Confidence', value: `${stats.avgConf}%`, icon: 'verified', color: 'var(--primary)' },
          { label: 'Status', value: stats.avgRisk > 70 ? 'Caution' : stats.avgRisk > 40 ? 'Balanced' : 'Sound', icon: 'shield', color: stats.avgRisk > 70 ? 'var(--error)' : '#22c55e' },
        ].map((s, i) => (
          <motion.div key={i} variants={card}
            className="p-5 rounded-2xl relative overflow-hidden cursor-default group"
            style={{ background: 'var(--surface-container-low)', border: '1px solid var(--outline-variant)' }}
            whileHover={{ y: -4, scale: 1.02 }}
            onHoverStart={() => setHoveredStat(i)} onHoverEnd={() => setHoveredStat(null)}>
            <div className="absolute top-3 right-3 opacity-10 group-hover:opacity-25 transition-opacity">
              <span className="material-symbols-outlined text-4xl">{s.icon}</span>
            </div>
            <p className="text-[10px] font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--on-surface-variant)' }}>{s.label}</p>
            <p className="text-3xl font-headline font-bold" style={{ color: s.color }}>
              {s.value} {s.suffix && <span className="text-sm font-mono font-normal" style={{ color: 'var(--on-surface-variant)' }}>{s.suffix}</span>}
            </p>
            <AnimatePresence>
              {hoveredStat === i && (
                <motion.div className="absolute bottom-0 left-0 right-0 h-[3px]" style={{ background: s.color }}
                  initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} exit={{ scaleX: 0 }} transition={{ duration: 0.25 }} />
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>

      {/* ── Pie + Trend Row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
        <motion.div variants={card} className="p-6 rounded-3xl flex flex-col" style={{ background: 'var(--surface-container-lowest)', border: '1px solid var(--outline-variant)' }}>
          <div className="flex items-center gap-2 mb-4">
            <span className="material-symbols-outlined text-lg" style={{ color: 'var(--primary)' }}>pie_chart</span>
            <h3 className="font-bold text-xs uppercase tracking-wider" style={{ color: 'var(--on-surface)' }}>Risk Distribution</h3>
          </div>
          <div className="flex-1 min-h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={stats.distribution} cx="50%" cy="50%" innerRadius={65} outerRadius={105} paddingAngle={4} dataKey="value" animationDuration={1400}>
                  {stats.distribution.map((e, i) => <Cell key={i} fill={e.color} style={{ filter: `drop-shadow(0 3px 6px ${e.color}55)` }} />)}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
                <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '11px', color: 'var(--on-surface-variant)' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div variants={card} className="p-6 rounded-3xl flex flex-col" style={{ background: 'var(--surface-container-lowest)', border: '1px solid var(--outline-variant)' }}>
          <div className="flex items-center gap-2 mb-4">
            <span className="material-symbols-outlined text-lg" style={{ color: 'var(--primary)' }}>trending_up</span>
            <h3 className="font-bold text-xs uppercase tracking-wider" style={{ color: 'var(--on-surface)' }}>Ethical Drift Timeline</h3>
          </div>
          <div className="flex-1 min-h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.trend} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--outline-variant)" vertical={false} />
                <XAxis dataKey="name" stroke="var(--on-surface-variant)" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--on-surface-variant)" fontSize={10} tickLine={false} axisLine={false} domain={[0, 100]} />
                <Tooltip content={<TrendTip />} />
                <Line type="monotone" dataKey="risk" stroke="var(--primary)" strokeWidth={3} dot={{ r: 3, fill: 'var(--surface-container-lowest)', strokeWidth: 2, stroke: 'var(--primary)' }} activeDot={{ r: 7 }} animationDuration={1800} />
                <Line type="monotone" dataKey="confidence" stroke="var(--accent)" strokeWidth={2} strokeDasharray="5 5" dot={false} animationDuration={2200} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* ── Radar + Activity Row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
        {/* Radar */}
        <motion.div variants={card} className="p-6 rounded-3xl flex flex-col" style={{ background: 'var(--surface-container-lowest)', border: '1px solid var(--outline-variant)' }}>
          <div className="flex items-center gap-2 mb-4">
            <span className="material-symbols-outlined text-lg" style={{ color: 'var(--primary)' }}>radar</span>
            <h3 className="font-bold text-xs uppercase tracking-wider" style={{ color: 'var(--on-surface)' }}>Framework Coverage</h3>
          </div>
          <div className="flex-1 min-h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={stats.radarData} outerRadius="75%">
                <PolarGrid stroke="var(--outline-variant)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--on-surface-variant)', fontSize: 11 }} />
                <Radar dataKey="value" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.2} strokeWidth={2} animationDuration={1600} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Activity Heatmap */}
        <motion.div variants={card} className="p-6 rounded-3xl flex flex-col" style={{ background: 'var(--surface-container-lowest)', border: '1px solid var(--outline-variant)' }}>
          <div className="flex items-center gap-2 mb-4">
            <span className="material-symbols-outlined text-lg" style={{ color: 'var(--primary)' }}>local_fire_department</span>
            <h3 className="font-bold text-xs uppercase tracking-wider" style={{ color: 'var(--on-surface)' }}>Activity Pulse</h3>
          </div>
          <div className="flex flex-wrap gap-2 flex-1 items-center justify-center">
            {stats.heatmap.map((d, i) => {
              const intensity = Math.min(d.count / 3, 1);
              return (
                <motion.div key={i} title={`${d.date}: ${d.count} analyses`}
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-[10px] font-bold cursor-default"
                  style={{ background: `rgba(129, 140, 248, ${0.1 + intensity * 0.7})`, color: intensity > 0.4 ? '#fff' : 'var(--on-surface-variant)' }}
                  whileHover={{ scale: 1.2 }} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.04, type: 'spring' }}>
                  {d.count}
                </motion.div>
              );
            })}
            {stats.heatmap.length === 0 && <p className="text-xs" style={{ color: 'var(--on-surface-variant)' }}>No data yet</p>}
          </div>
        </motion.div>

        {/* Recent Analyses */}
        <motion.div variants={card} className="p-6 rounded-3xl flex flex-col" style={{ background: 'var(--surface-container-lowest)', border: '1px solid var(--outline-variant)' }}>
          <div className="flex items-center gap-2 mb-4">
            <span className="material-symbols-outlined text-lg" style={{ color: 'var(--primary)' }}>schedule</span>
            <h3 className="font-bold text-xs uppercase tracking-wider" style={{ color: 'var(--on-surface)' }}>Recent Analyses</h3>
          </div>
          <div className="flex flex-col gap-2 flex-1">
            {stats.recentItems.map((item, i) => {
              const risk = item.result?.ethicalRisk ?? 50;
              const riskColor = risk > 65 ? '#ef4444' : risk > 40 ? '#eab308' : '#22c55e';
              return (
                <motion.div key={i} className="p-3 rounded-xl flex items-center gap-3 group cursor-default"
                  style={{ background: 'var(--surface-container-low)', border: '1px solid var(--outline-variant)' }}
                  whileHover={{ x: 4 }}>
                  <div className="w-2 h-8 rounded-full flex-shrink-0" style={{ background: riskColor }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold truncate" style={{ color: 'var(--on-surface)' }}>{item.title || 'Dilemma'}</p>
                    <p className="text-[10px] font-mono" style={{ color: 'var(--on-surface-variant)' }}>Risk {risk} · Conf {item.result?.confidenceScore ?? '?'}%</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* ── Quick Start ── */}
      <motion.div variants={card} className="mb-4">
        <div className="flex items-center gap-2 mb-4">
          <span className="material-symbols-outlined text-lg" style={{ color: 'var(--primary)' }}>bolt</span>
          <h3 className="font-bold text-xs uppercase tracking-wider" style={{ color: 'var(--on-surface)' }}>Quick-Start Scenarios</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {TEMPLATES.map((t, i) => (
            <motion.button key={i} onClick={() => onAnalyze?.(t.prompt)} whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.97 }}
              className="p-4 rounded-2xl text-left flex items-start gap-3 group"
              style={{ background: 'var(--surface-container-low)', border: '1px solid var(--outline-variant)' }}>
              <span className="material-symbols-outlined text-xl mt-0.5 transition-transform group-hover:scale-125 group-hover:rotate-[-8deg]" style={{ color: 'var(--primary)' }}>{t.icon}</span>
              <div>
                <p className="text-sm font-bold" style={{ color: 'var(--on-surface)' }}>{t.label}</p>
                <p className="text-xs line-clamp-2 mt-1" style={{ color: 'var(--on-surface-variant)' }}>{t.prompt}</p>
              </div>
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* CTA */}
      <motion.div variants={card} className="text-center mt-8">
        <button onClick={onNewAnalysis}
          className="btn-primary px-8 py-3 text-sm font-bold inline-flex items-center gap-2">
          <span className="material-symbols-outlined text-lg">add</span> New Analysis
        </button>
      </motion.div>
    </motion.div>
  );
};

export default Dashboard;
