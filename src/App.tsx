import { useState, useMemo, useEffect } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  LineChart,
  Line
} from 'recharts';
import { 
  TrendingUp, 
  DollarSign, 
  Calendar, 
  Percent, 
  ArrowRight, 
  Info, 
  Table as TableIcon, 
  BarChart3, 
  RotateCcw,
  Calculator,
  Plus,
  Trash2,
  Layers,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility for merging tailwind classes
 */
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Types for simulation data
interface MonthlyData {
  month: number;
  totalInvested: number;
  totalInterest: number;
  totalAmount: number;
  monthlyInterest: number;
}

interface Scenario {
  id: string;
  name: string;
  initialValue: number;
  monthlyInvestment: number;
  interestRate: number;
  interestType: 'annual' | 'monthly';
  period: number;
  periodType: 'years' | 'months';
  color: string;
}

interface ScenarioResult {
  scenarioId: string;
  scenarioName: string;
  monthlyData: MonthlyData[];
  totalInvested: number;
  totalInterest: number;
  totalAmount: number;
  color: string;
}

const SCENARIO_COLORS = ['#334155', '#3b82f6', '#10b981', '#f59e0b'];

export default function App() {
  // Scenarios state
  const [scenarios, setScenarios] = useState<Scenario[]>([
    {
      id: 'main',
      name: 'Cenário Principal',
      initialValue: 1000,
      monthlyInvestment: 500,
      interestRate: 12,
      interestType: 'annual',
      period: 10,
      periodType: 'years',
      color: SCENARIO_COLORS[0]
    }
  ]);

  // Results state
  const [results, setResults] = useState<ScenarioResult[]>([]);
  const [activeTab, setActiveTab] = useState<string>('main');

  // Formatting helpers
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const calculateScenario = (scenario: Scenario): ScenarioResult => {
    const totalMonths = scenario.periodType === 'years' ? scenario.period * 12 : scenario.period;
    const monthlyRate = scenario.interestType === 'annual' 
      ? Math.pow(1 + scenario.interestRate / 100, 1 / 12) - 1 
      : scenario.interestRate / 100;

    let currentAmount = scenario.initialValue;
    let totalInvested = scenario.initialValue;
    let totalInterest = 0;
    const monthlyData: MonthlyData[] = [];

    // Initial state (Month 0)
    monthlyData.push({
      month: 0,
      totalInvested: scenario.initialValue,
      totalInterest: 0,
      totalAmount: scenario.initialValue,
      monthlyInterest: 0
    });

    for (let i = 1; i <= totalMonths; i++) {
      const interestOfMonth = currentAmount * monthlyRate;
      currentAmount += interestOfMonth + scenario.monthlyInvestment;
      totalInvested += scenario.monthlyInvestment;
      totalInterest += interestOfMonth;

      monthlyData.push({
        month: i,
        totalInvested: Math.round(totalInvested * 100) / 100,
        totalInterest: Math.round(totalInterest * 100) / 100,
        totalAmount: Math.round(currentAmount * 100) / 100,
        monthlyInterest: Math.round(interestOfMonth * 100) / 100
      });
    }

    return {
      scenarioId: scenario.id,
      scenarioName: scenario.name,
      monthlyData,
      totalInvested,
      totalInterest,
      totalAmount: currentAmount,
      color: scenario.color
    };
  };

  const calculateAll = () => {
    const allResults = scenarios.map(calculateScenario);
    setResults(allResults);
  };

  // Initial calculation
  useEffect(() => {
    calculateAll();
  }, [scenarios]);

  const addScenario = () => {
    if (scenarios.length >= 4) return;
    const newId = Math.random().toString(36).substr(2, 9);
    const lastScenario = scenarios[scenarios.length - 1];
    setScenarios([
      ...scenarios,
      {
        ...lastScenario,
        id: newId,
        name: `Cenário ${scenarios.length + 1}`,
        color: SCENARIO_COLORS[scenarios.length]
      }
    ]);
    setActiveTab(newId);
  };

  const removeScenario = (id: string) => {
    if (scenarios.length <= 1) return;
    const newScenarios = scenarios.filter(s => s.id !== id);
    setScenarios(newScenarios);
    if (activeTab === id) {
      setActiveTab(newScenarios[0].id);
    }
  };

  const updateScenario = (id: string, updates: Partial<Scenario>) => {
    setScenarios(scenarios.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  const reset = () => {
    setScenarios([
      {
        id: 'main',
        name: 'Cenário Principal',
        initialValue: 0,
        monthlyInvestment: 0,
        interestRate: 0,
        interestType: 'annual',
        period: 0,
        periodType: 'years',
        color: SCENARIO_COLORS[0]
      }
    ]);
    setActiveTab('main');
  };

  const comparisonChartData = useMemo(() => {
    if (results.length === 0) return [];
    
    // Find max months across all scenarios
    const maxMonths = Math.max(...results.map(r => r.monthlyData.length));
    const data = [];

    for (let i = 0; i < maxMonths; i++) {
      const entry: any = { month: i };
      results.forEach(r => {
        if (r.monthlyData[i]) {
          entry[r.scenarioName] = r.monthlyData[i].totalAmount;
        }
      });
      data.push(entry);
    }
    return data;
  }, [results]);

  const activeResult = results.find(r => r.scenarioId === activeTab) || results[0];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-slate-900 p-1.5 rounded-lg">
              <Calculator className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Anderson <span className="text-slate-500 font-medium">Calculadora</span>
            </h1>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#" className="hover:text-slate-900 transition-colors">Simuladores</a>
            <a href="#" className="hover:text-slate-900 transition-colors">Investimentos</a>
            <a href="#" className="hover:text-slate-900 transition-colors">Blog</a>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Title Section */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-slate-500 text-sm font-medium uppercase tracking-wider">
            <span>Home</span>
            <ArrowRight className="w-3 h-3" />
            <span>Calculadoras</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
            Calculadora de Juros Compostos
          </h2>
        </div>

        {/* Scenarios Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {scenarios.map((scenario) => (
            <button
              key={scenario.id}
              onClick={() => setActiveTab(scenario.id)}
              className={cn(
                "px-4 py-2 rounded-full text-sm font-bold transition-all flex items-center gap-2 border",
                activeTab === scenario.id 
                  ? "bg-slate-900 text-white border-slate-900 shadow-md" 
                  : "bg-white text-slate-600 border-slate-200 hover:border-slate-400"
              )}
            >
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: scenario.color }} />
              {scenario.name}
              {scenarios.length > 1 && (
                <Trash2 
                  className="w-3 h-3 ml-1 hover:text-red-400 transition-colors" 
                  onClick={(e) => {
                    e.stopPropagation();
                    removeScenario(scenario.id);
                  }}
                />
              )}
            </button>
          ))}
          {scenarios.length < 4 && (
            <button
              onClick={addScenario}
              className="px-4 py-2 rounded-full text-sm font-bold bg-white text-slate-600 border border-dashed border-slate-300 hover:border-slate-900 hover:text-slate-900 transition-all flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Novo Cenário
            </button>
          )}
        </div>

        {/* Input Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-slate-900 p-1.5 rounded-md">
                <TrendingUp className="w-4 h-4 text-white" />
              </div>
              <h3 className="font-bold text-slate-800 uppercase text-sm tracking-wide">
                Configurar {scenarios.find(s => s.id === activeTab)?.name}
              </h3>
            </div>
          </div>
          
          <div className="p-6 md:p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Nome do Cenário */}
              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-semibold text-slate-700">Nome do Cenário</label>
                <input
                  type="text"
                  value={scenarios.find(s => s.id === activeTab)?.name || ''}
                  onChange={(e) => updateScenario(activeTab, { name: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none transition-all font-medium"
                />
              </div>

              {/* Valor Inicial */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Valor Inicial</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <span className="text-slate-400 font-medium">R$</span>
                  </div>
                  <input
                    type="number"
                    value={scenarios.find(s => s.id === activeTab)?.initialValue || 0}
                    onChange={(e) => updateScenario(activeTab, { initialValue: Number(e.target.value) })}
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none transition-all font-medium"
                  />
                </div>
              </div>

              {/* Taxa de Juros */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Taxa de Juros</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Percent className="w-4 h-4 text-slate-400" />
                    </div>
                    <input
                      type="number"
                      value={scenarios.find(s => s.id === activeTab)?.interestRate || 0}
                      onChange={(e) => updateScenario(activeTab, { interestRate: Number(e.target.value) })}
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none transition-all font-medium"
                    />
                  </div>
                  <select
                    value={scenarios.find(s => s.id === activeTab)?.interestType || 'annual'}
                    onChange={(e) => updateScenario(activeTab, { interestType: e.target.value as any })}
                    className="px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none transition-all font-semibold text-sm uppercase text-slate-600"
                  >
                    <option value="annual">Anual</option>
                    <option value="monthly">Mensal</option>
                  </select>
                </div>
              </div>

              {/* Período */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Período</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Calendar className="w-4 h-4 text-slate-400" />
                    </div>
                    <input
                      type="number"
                      value={scenarios.find(s => s.id === activeTab)?.period || 0}
                      onChange={(e) => updateScenario(activeTab, { period: Number(e.target.value) })}
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none transition-all font-medium"
                    />
                  </div>
                  <select
                    value={scenarios.find(s => s.id === activeTab)?.periodType || 'years'}
                    onChange={(e) => updateScenario(activeTab, { periodType: e.target.value as any })}
                    className="px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none transition-all font-semibold text-sm uppercase text-slate-600"
                  >
                    <option value="years">Anos</option>
                    <option value="months">Meses</option>
                  </select>
                </div>
              </div>

              {/* Investimento Mensal */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Investimento Mensal</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <span className="text-slate-400 font-medium">R$</span>
                  </div>
                  <input
                    type="number"
                    value={scenarios.find(s => s.id === activeTab)?.monthlyInvestment || 0}
                    onChange={(e) => updateScenario(activeTab, { monthlyInvestment: Number(e.target.value) })}
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none transition-all font-medium"
                  />
                </div>
              </div>
            </div>

            <div className="mt-10 flex flex-col sm:flex-row items-center justify-end gap-4">
              <button
                onClick={reset}
                className="w-full sm:w-auto px-8 py-3.5 flex items-center justify-center gap-2 font-bold text-slate-600 hover:text-slate-900 transition-colors uppercase text-sm tracking-widest"
              >
                <RotateCcw className="w-4 h-4" />
                Limpar Tudo
              </button>
              <button
                onClick={calculateAll}
                className="w-full sm:w-auto px-12 py-3.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold transition-all shadow-lg shadow-slate-200 uppercase text-sm tracking-widest flex items-center justify-center gap-2"
              >
                Recalcular
              </button>
            </div>
          </div>
        </div>

        {/* Comparison Section */}
        {results.length > 1 && (
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-1.5 rounded-md">
                <Layers className="w-4 h-4 text-white" />
              </div>
              <h3 className="font-bold text-slate-800 uppercase text-sm tracking-wide">
                Comparativo de Cenários
              </h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {results.map((r) => (
                <div 
                  key={r.scenarioId} 
                  className={cn(
                    "bg-white p-5 rounded-2xl border transition-all",
                    activeTab === r.scenarioId ? "border-slate-900 ring-1 ring-slate-900" : "border-slate-200"
                  )}
                >
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: r.color }} />
                    <span className="font-bold text-slate-800 text-sm">{r.scenarioName}</span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500">Total Final:</span>
                      <span className="font-bold text-slate-900">{formatCurrency(r.totalAmount)}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500">Total Juros:</span>
                      <span className="font-semibold text-slate-600">{formatCurrency(r.totalInterest)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-6">
              <h4 className="text-sm font-bold text-slate-800 mb-6 flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Comparação de Crescimento
              </h4>
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={comparisonChartData.filter((_, i) => i % (comparisonChartData.length > 60 ? 12 : 1) === 0)}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                    <YAxis 
                      tickFormatter={(val) => `R$ ${val >= 1000 ? (val / 1000).toFixed(0) + 'k' : val}`}
                      stroke="#94a3b8"
                      fontSize={12}
                    />
                    <Tooltip 
                      formatter={(value: number) => formatCurrency(value)}
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    />
                    <Legend />
                    {results.map((r) => (
                      <Line 
                        key={r.scenarioId}
                        type="monotone" 
                        dataKey={r.scenarioName} 
                        stroke={r.color} 
                        strokeWidth={3}
                        dot={false}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* Active Scenario Results */}
        <AnimatePresence mode="wait">
          {activeResult && (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-1">
                  <p className="text-slate-500 text-sm font-medium">Valor Total Investido</p>
                  <p className="text-2xl font-bold text-slate-900">{formatCurrency(activeResult.totalInvested)}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-1">
                  <p className="text-slate-500 text-sm font-medium">Total em Juros</p>
                  <p className="text-2xl font-bold text-slate-400">{formatCurrency(activeResult.totalInterest)}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-1 ring-2 ring-slate-900 ring-offset-2">
                  <p className="text-slate-500 text-sm font-medium">Valor Total Final</p>
                  <p className="text-2xl font-bold text-slate-900">{formatCurrency(activeResult.totalAmount)}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                  <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex items-center gap-3">
                    <BarChart3 className="w-4 h-4 text-slate-600" />
                    <h3 className="font-bold text-slate-800 uppercase text-xs tracking-wide">Distribuição</h3>
                  </div>
                  <div className="p-6 flex-1 flex flex-col items-center justify-center min-h-[300px]">
                    <ResponsiveContainer width="100%" height={250}>
                      <PieChart>
                        <Pie
                          data={[
                            { name: 'Total Investido', value: activeResult.totalInvested, color: activeResult.color },
                            { name: 'Total em Juros', value: activeResult.totalInterest, color: '#e2e8f0' },
                          ]}
                          cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value"
                        >
                          <Cell fill={activeResult.color} />
                          <Cell fill="#e2e8f0" />
                        </Pie>
                        <Tooltip formatter={(value: number) => formatCurrency(value)} />
                        <Legend verticalAlign="bottom" height={36}/>
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex items-center gap-3">
                    <TrendingUp className="w-4 h-4 text-slate-600" />
                    <h3 className="font-bold text-slate-800 uppercase text-xs tracking-wide">Evolução Patrimonial</h3>
                  </div>
                  <div className="p-6 min-h-[400px]">
                    <ResponsiveContainer width="100%" height={400}>
                      <BarChart data={activeResult.monthlyData.filter((_, i) => i % (activeResult.monthlyData.length > 60 ? 12 : 1) === 0)}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                        <YAxis 
                          tickFormatter={(val) => `R$ ${val >= 1000 ? (val / 1000).toFixed(0) + 'k' : val}`}
                          stroke="#94a3b8" fontSize={12}
                        />
                        <Tooltip formatter={(value: number) => formatCurrency(value)} />
                        <Legend verticalAlign="top" height={36}/>
                        <Bar dataKey="totalInvested" name="Total Investido" stackId="a" fill={activeResult.color} />
                        <Bar dataKey="totalInterest" name="Total Juros" stackId="a" fill="#cbd5e1" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex items-center gap-3">
                  <TableIcon className="w-4 h-4 text-slate-600" />
                  <h3 className="font-bold text-slate-800 uppercase text-xs tracking-wide">Tabela de Evolução</h3>
                </div>
                <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="sticky top-0 z-10">
                      <tr className="bg-slate-100 text-slate-500 font-semibold border-b border-slate-200">
                        <th className="px-6 py-4">Mês</th>
                        <th className="px-6 py-4">Juros Mensal</th>
                        <th className="px-6 py-4">Total Juros</th>
                        <th className="px-6 py-4">Total Investido</th>
                        <th className="px-6 py-4">Valor Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {activeResult.monthlyData.map((row) => (
                        <tr key={row.month} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-6 py-4 font-medium text-slate-600">{row.month}</td>
                          <td className="px-6 py-4 text-slate-500">{formatCurrency(row.monthlyInterest)}</td>
                          <td className="px-6 py-4 text-slate-400">{formatCurrency(row.totalInterest)}</td>
                          <td className="px-6 py-4 text-slate-600">{formatCurrency(row.totalInvested)}</td>
                          <td className="px-6 py-4 font-bold text-slate-900">{formatCurrency(row.totalAmount)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Educational Content */}
        <div className="space-y-12 pt-16 border-t border-slate-200 max-w-4xl mx-auto">
          <section className="space-y-6">
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Calculadora de Juros Compostos</h2>
            <p className="text-slate-600 leading-relaxed text-lg">
              A calculadora de juros compostos é uma ferramenta fundamental para análise de investimentos e planejamento financeiro. Permite calcular o crescimento de aplicações ao longo do tempo, considerando a capitalização contínua dos rendimentos sobre o valor inicial investido.
            </p>
          </section>

          <section className="space-y-6">
            <h3 className="text-2xl font-bold text-slate-900">O que são juros compostos e como eles são calculados?</h3>
            <p className="text-slate-600 leading-relaxed">
              Os juros compostos representam um sistema de capitalização onde os rendimentos de cada período são incorporados ao capital inicial, gerando novos rendimentos nos períodos subsequentes. Este mecanismo é amplamente utilizado em produtos financeiros como CDBs, LCIs, fundos de investimento e títulos públicos.
            </p>
            <div className="bg-slate-50 p-8 rounded-2xl border border-slate-200 text-center">
              <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">A fórmula matemática</p>
              <p className="text-4xl font-black text-slate-900 font-mono">M = C (1+i)<sup>t</sup></p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 text-sm text-slate-500">
                <div><span className="font-bold text-slate-900">M</span> = Montante final</div>
                <div><span className="font-bold text-slate-900">C</span> = Capital inicial</div>
                <div><span className="font-bold text-slate-900">i</span> = Taxa de juros</div>
                <div><span className="font-bold text-slate-900">t</span> = Períodos</div>
              </div>
            </div>
            <div className="bg-blue-50 border-l-4 border-blue-500 p-6 rounded-r-2xl">
              <h4 className="font-bold text-blue-900 mb-2 flex items-center gap-2">
                <Info className="w-4 h-4" />
                Um exemplo prático:
              </h4>
              <p className="text-blue-800">
                R$ 10.000 aplicados a 1% ao mês durante 12 meses resultam em R$ 11.268,25, sendo R$ 1.268,25 provenientes de juros compostos. O valor final supera em R$ 68,25 o que seria obtido com juros simples no mesmo período.
              </p>
            </div>
          </section>

          <section className="space-y-6">
            <h3 className="text-2xl font-bold text-slate-900">Qual a diferença entre juros simples e juros compostos?</h3>
            <p className="text-slate-600 leading-relaxed">
              Os juros simples incidem apenas sobre o capital inicial, mantendo o mesmo valor de rendimento a cada período. A fórmula aplicada é J = C × i × t, resultando em crescimento linear constante.
            </p>
            <p className="text-slate-600 leading-relaxed">
              Nos juros compostos, os rendimentos são reinvestidos automaticamente, fazendo com que a base de cálculo aumente a cada período. Esta característica gera crescimento exponencial, especialmente em prazos mais longos.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-200">
                <p className="text-xs font-bold text-slate-400 uppercase mb-2">Juros Simples (10 anos)</p>
                <p className="text-2xl font-bold text-slate-900">R$ 90.000</p>
                <p className="text-sm text-slate-500">R$ 40.000 em juros</p>
              </div>
              <div className="bg-slate-900 p-6 rounded-2xl text-white">
                <p className="text-xs font-bold text-slate-400 uppercase mb-2">Juros Compostos (10 anos)</p>
                <p className="text-2xl font-bold">R$ 107.946</p>
                <p className="text-sm text-slate-400">R$ 57.946 em juros</p>
              </div>
            </div>
          </section>

          <section className="space-y-6">
            <h3 className="text-2xl font-bold text-slate-900">Como os juros ganham força com o tempo?</h3>
            <p className="text-slate-600 leading-relaxed">
              Após 10 anos de aportes mensais, os juros acumulados podem quase igualar o valor investido. Isso acontece por causa dos juros compostos, que fazem o dinheiro render em cima dos rendimentos anteriores. No começo, o crescimento é mais devagar, puxado pelos aportes mensais. Mas com o tempo, os juros ganham força e passam a crescer cada vez mais rápido.
            </p>
          </section>

          <section className="space-y-8">
            <h3 className="text-2xl font-bold text-slate-900">Quais informações você precisa para usar a calculadora?</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <h4 className="font-bold text-slate-800 flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-slate-400" />
                  Valor inicial
                </h4>
                <p className="text-sm text-slate-500">Valor disponível para investimento inicial.</p>
              </div>
              <div className="space-y-2">
                <h4 className="font-bold text-slate-800 flex items-center gap-2">
                  <Percent className="w-4 h-4 text-slate-400" />
                  Taxa de juros
                </h4>
                <p className="text-sm text-slate-500">Percentual de rentabilidade esperada por período.</p>
              </div>
              <div className="space-y-2">
                <h4 className="font-bold text-slate-800 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  Período
                </h4>
                <p className="text-sm text-slate-500">Prazo do investimento em meses ou anos.</p>
              </div>
              <div className="space-y-2">
                <h4 className="font-bold text-slate-800 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-slate-400" />
                  Investimento mensal
                </h4>
                <p className="text-sm text-slate-500">Valores regulares que ampliam os resultados finais.</p>
              </div>
            </div>
          </section>

          <section className="space-y-6">
            <h3 className="text-2xl font-bold text-slate-900">Por que usar uma calculadora de juros compostos?</h3>
            <p className="text-slate-600 leading-relaxed">
              A ferramenta mostra o impacto do tempo nos investimentos. Adiar uma aplicação por 2 anos pode representar milhares de reais a menos no montante final. Auxilia no estabelecimento de metas financeiras realistas. Por exemplo, para acumular R$ 500.000 em 15 anos com rentabilidade de 9% ao ano, são necessários aportes mensais de R$ 1.523.
            </p>
          </section>

          <section className="space-y-8 bg-slate-900 text-white p-10 rounded-3xl">
            <h3 className="text-2xl font-bold">Dúvidas Comuns</h3>
            <div className="space-y-6">
              <div className="space-y-2">
                <h4 className="font-bold text-blue-400">Como calcular juros compostos?</h4>
                <p className="text-slate-400 text-sm leading-relaxed">
                  O cálculo segue a fórmula: M = C × (1 + i)<sup>t</sup>. <br />
                  Exemplo: R$ 5.000 a 0,8% ao mês por 24 meses resulta em R$ 6.049,47. <br />
                  Com aportes de R$ 500, o montante total seria R$ 18.751,05.
                </p>
              </div>
              <div className="space-y-2">
                <h4 className="font-bold text-blue-400">Quanto rende 1.000 reais em juros compostos?</h4>
                <p className="text-slate-400 text-sm leading-relaxed">
                  Depende da taxa e do tempo. A 1% ao mês, em 10 anos, R$ 1.000 se transformam em aproximadamente R$ 3.300. Em 20 anos, o valor salta para R$ 10.890.
                </p>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-20 border-t border-slate-200 py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 text-center space-y-4">
          <div className="flex items-center justify-center gap-2">
            <Calculator className="w-5 h-5 text-slate-400" />
            <span className="font-bold text-slate-900">Anderson Calculadora</span>
          </div>
          <p className="text-slate-500 text-sm">
            © 2026 Anderson Calculadora. Todos os direitos reservados. 
            <br />
            As simulações não garantem rentabilidade futura.
          </p>
        </div>
      </footer>
    </div>
  );
}
