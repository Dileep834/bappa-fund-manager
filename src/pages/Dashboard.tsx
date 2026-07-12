import React, { useEffect, useState } from 'react';
import type { DashboardStats, Collection } from '../types';
import { IndianRupee, Users, TrendingUp, TrendingDown, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { useCollections, useExpenses } from '../hooks/useFirebase';
import { useAuth } from '../context/AuthContext';

export const Dashboard: React.FC = () => {
  const { t } = useTranslation();
  const { currentUser } = useAuth();
  const { collections, loading: loadingCol } = useCollections(currentUser?.companyId);
  const { expenses, loading: loadingExp } = useExpenses(currentUser?.companyId);
  const loading = loadingCol || loadingExp;

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentCollections, setRecentCollections] = useState<Collection[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);
  const [expenseData, setExpenseData] = useState<any[]>([]);

  useEffect(() => {
    if (loading) return;

    const totalCol = collections.reduce((s, c) => s + c.amount, 0);
    const totalExp = expenses.reduce((s, e) => s + e.amount, 0);

    setStats({
      totalCollection: totalCol,
      totalExpenses: totalExp,
      currentBalance: totalCol - totalExp,
      collectionCount: collections.length
    });
    
    
    // Get last 5 collections (already sorted desc by hook)
    setRecentCollections(collections.slice(0, 5));

    // Prepare line chart data (collections by date)
    const groupedCollections = collections.reduce((acc, curr) => {
      const date = new Date(curr.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
      acc[date] = (acc[date] || 0) + curr.amount;
      return acc;
    }, {} as Record<string, number>);
    
    const formattedChartData = Object.keys(groupedCollections).map(date => ({
      name: date,
      Inflows: groupedCollections[date]
    })).reverse(); // Oldest to newest
    setChartData(formattedChartData);

    // Prepare pie chart data (expenses by category)
    const groupedExpenses = expenses.reduce((acc, curr) => {
      acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
      return acc;
    }, {} as Record<string, number>);

    const formattedExpenseData = Object.keys(groupedExpenses).map(cat => ({
      name: cat,
      value: groupedExpenses[cat]
    }));
    setExpenseData(formattedExpenseData);
  }, [collections, expenses, loading]);

  const COLORS = ['#f97316', '#3b82f6', '#10b981', '#8b5cf6', '#ec4899'];

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title={t('TotalCollection')} 
          amount={stats.totalCollection} 
          icon={<IndianRupee className="w-6 h-6 text-emerald-600" />}
          bgColor="bg-emerald-50"
        />
        <StatCard 
          title={t('TotalExpenses')} 
          amount={stats.totalExpenses} 
          icon={<TrendingDown className="w-6 h-6 text-rose-600" />}
          bgColor="bg-rose-50"
        />
        <StatCard 
          title={t('CurrentBalance')} 
          amount={stats.currentBalance} 
          icon={<TrendingUp className="w-6 h-6 text-primary-600" />}
          bgColor="bg-primary-50"
        />
        <StatCard 
          title={t('TotalReceipts')} 
          amount={stats.collectionCount} 
          icon={<Users className="w-6 h-6 text-blue-600" />}
          bgColor="bg-blue-50"
          isCurrency={false}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Line Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-6">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-6">{t('Cashflow')}</h3>
          <div className="h-72">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} dx={-10} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    itemStyle={{ color: '#10b981', fontWeight: 'bold' }}
                  />
                  <Line type="monotone" dataKey="Inflows" stroke="#10b981" strokeWidth={3} dot={{r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff'}} activeDot={{r: 6}} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400">{t('NotEnoughData')}</div>
            )}
          </div>
        </div>

        {/* Pie Chart */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 flex flex-col">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-2">{t('Outflows')}</h3>
          <div className="flex-1 min-h-[250px]">
            {expenseData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expenseData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {expenseData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    itemStyle={{ fontWeight: 'bold' }}
                    formatter={(value: any) => `₹${value}`}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm text-center">{t('NoExpensesChart')}</div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">{t('RecentCollections')}</h3>
          <Link to="/collection" className="text-sm font-medium text-primary-600 hover:text-primary-700">
            Add New +
          </Link>
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-700">
          {recentCollections.length === 0 ? (
            <div className="p-6 text-center text-slate-500 dark:text-slate-400">No collections yet.</div>
          ) : (
            recentCollections.map((col) => (
              <div key={col.id} className="p-4 px-4 sm:px-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4 hover:bg-slate-50 dark:bg-slate-800 transition-colors border-b last:border-0 border-slate-100 dark:border-slate-700">
                <div className="w-full sm:w-auto overflow-hidden">
                  <p className="font-medium text-slate-800 dark:text-slate-100 truncate">{col.name}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-2 flex-wrap">
                    <span>{new Date(col.date).toLocaleDateString()}</span>
                    <span>•</span>
                    <span>{col.mode}</span>
                    {col.createdBy && (
                      <>
                        <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-600 flex-shrink-0"></span>
                        <span className="truncate">by {col.createdBy}</span>
                      </>
                    )}
                  </p>
                </div>
                <div className="flex items-center justify-between w-full sm:w-auto sm:justify-end gap-4">
                  <span className="font-semibold text-emerald-600 flex items-center">
                    ₹{col.amount.toLocaleString()}
                  </span>
                  <Link 
                    to={`/receipt/${col.id}`}
                    className="p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
                    title="View Receipt"
                  >
                    Receipt
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

function StatCard({ title, amount, icon, bgColor, isCurrency = true }: { title: string, amount: number, icon: React.ReactNode, bgColor: string, isCurrency?: boolean }) {
  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 flex items-center gap-4">
      <div className={`p-4 rounded-xl ${bgColor}`}>
        {icon}
      </div>
      <div>
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">{title}</p>
        <h4 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
          {isCurrency ? '₹' : ''}{amount.toLocaleString()}
        </h4>
      </div>
    </div>
  );
}
