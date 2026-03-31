import { useMemo } from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js'
import { Bar, Line, Doughnut } from 'react-chartjs-2'
import { Wallet, BarChart3, TrendingUp, Target, Goal, Trophy, LineChart } from 'lucide-react'
import { useTransactions } from '../context/TransactionContext'
import { useSettings } from '../context/SettingsContext'
import { formatCurrency, sumMoney, averageMoney, percentageChange, formatPercentage } from '../utils/currency'
import { getYear, getMonth, getMonthName, getCurrentYear, getUniqueYears } from '../utils/date'

// Registrar componentes do Chart.js
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

function Dashboard() {
  const { transactions, isLoaded } = useTransactions()
  const { settings } = useSettings()
  const currentYear = getCurrentYear()
  const currentMonth = new Date().getMonth()

  // Calcular métricas
  const metrics = useMemo(() => {
    if (!transactions.length) {
      return {
        monthlyContributions: Array(12).fill(0),
        yearlyTotals: {},
        yearlyChanges: [],
        monthlyAverages: Array(12).fill(0),
        yearlyAverages: {},
        totalContributions: 0,
        contributionCount: 0
      }
    }

    // Contribuições mensais do ano corrente
    const monthlyContributions = Array(12).fill(0)
    const monthlyCount = Array(12).fill(0)

    // Totais por ano
    const yearlyTotals = {}
    const yearlyCount = {}

    transactions.forEach(t => {
      const year = getYear(t.date)
      const month = getMonth(t.date)
      const amount = parseFloat(t.amount) || 0

      // Mensal (ano corrente)
      if (year === currentYear) {
        monthlyContributions[month] = sumMoney(monthlyContributions[month], amount)
        monthlyCount[month]++
      }

      // Anual
      if (!yearlyTotals[year]) {
        yearlyTotals[year] = 0
        yearlyCount[year] = 0
      }
      yearlyTotals[year] = sumMoney(yearlyTotals[year], amount)
      yearlyCount[year]++
    })

    // Variação ano a ano
    const years = getUniqueYears(transactions)
    const yearlyChanges = years.map((year, index) => {
      if (index === 0) {
        return { year, change: 0 }
      }
      const prevYear = years[index - 1]
      const change = percentageChange(yearlyTotals[prevYear], yearlyTotals[year])
      return { year, change }
    })

    // Médias mensais (do ano corrente)
    const monthlyAverages = monthlyContributions.map((total, index) => {
      const count = monthlyCount[index]
      return count > 0 ? total / count : 0
    })

    // Médias anuais
    const yearlyAverages = {}
    Object.keys(yearlyTotals).forEach(year => {
      const count = yearlyCount[year]
      yearlyAverages[year] = count > 0 ? yearlyTotals[year] / count : 0
    })

    // Totais gerais
    const allAmounts = transactions.map(t => parseFloat(t.amount) || 0)
    const totalContributions = sumMoney(...allAmounts)

    return {
      monthlyContributions,
      yearlyTotals,
      yearlyChanges,
      monthlyAverages,
      yearlyAverages,
      totalContributions,
      contributionCount: transactions.length
    }
  }, [transactions, currentYear])

  // Configuração comum dos gráficos
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          padding: 20,
          usePointStyle: true
        }
      }
    }
  }

  // Dados do gráfico de contribuições mensais
  const monthlyChartData = {
    labels: Array(12).fill(0).map((_, i) => getMonthName(i, true)),
    datasets: [
      {
        label: `Contribuições ${currentYear}`,
        data: metrics.monthlyContributions,
        backgroundColor: 'rgba(76, 175, 80, 0.6)',
        borderColor: 'rgba(76, 175, 80, 1)',
        borderWidth: 2,
        borderRadius: 6
      }
    ]
  }

  // Dados do gráfico de totais por ano
  const years = Object.keys(metrics.yearlyTotals).sort()
  const yearlyChartData = {
    labels: years,
    datasets: [
      {
        label: 'Total Anual',
        data: years.map(y => metrics.yearlyTotals[y]),
        backgroundColor: [
          'rgba(255, 99, 132, 0.6)',
          'rgba(54, 162, 235, 0.6)',
          'rgba(255, 206, 86, 0.6)',
          'rgba(75, 192, 192, 0.6)',
          'rgba(153, 102, 255, 0.6)'
        ],
        borderColor: [
          'rgba(255, 99, 132, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(255, 206, 86, 1)',
          'rgba(75, 192, 192, 1)',
          'rgba(153, 102, 255, 1)'
        ],
        borderWidth: 2
      }
    ]
  }

  // Dados do gráfico de variação por ano
  const changeChartData = {
    labels: metrics.yearlyChanges.slice(1).map(c => c.year.toString()),
    datasets: [
      {
        label: 'Variação %',
        data: metrics.yearlyChanges.slice(1).map(c => c.change),
        borderColor: 'rgba(156, 39, 176, 1)',
        backgroundColor: 'rgba(156, 39, 176, 0.2)',
        fill: true,
        tension: 0.4,
        pointRadius: 6,
        pointHoverRadius: 8
      }
    ]
  }

  // Dados do gráfico de médias
  const averageChartData = {
    labels: Array(12).fill(0).map((_, i) => getMonthName(i, true)),
    datasets: [
      {
        label: 'Média Mensal',
        data: metrics.monthlyAverages,
        borderColor: 'rgba(255, 152, 0, 1)',
        backgroundColor: 'rgba(255, 152, 0, 0.2)',
        fill: true,
        tension: 0.3,
        pointRadius: 4
      }
    ]
  }

  if (!isLoaded) {
    return (
      <div className="animate-fade-in">
        <div className="flex items-center justify-center min-h-[300px] text-lg text-gray-600 dark:text-gray-400">Carregando dados...</div>
      </div>
    )
  }

  // Calcular progresso das metas
  const currentMonthTotal = metrics.monthlyContributions[currentMonth] || 0
  const monthlyGoal = settings.goals.monthly || 0
  const yearlyGoal = settings.goals.yearly || 0
  const currentYearTotal = metrics.yearlyTotals[currentYear] || 0
  
  const monthlyProgress = monthlyGoal > 0 ? Math.min((currentMonthTotal / monthlyGoal) * 100, 100) : 0
  const yearlyProgress = yearlyGoal > 0 ? Math.min((currentYearTotal / yearlyGoal) * 100, 100) : 0

  // Previsão anual baseada no histórico
  const monthsWithData = metrics.monthlyContributions.filter(m => m > 0).length
  const averageMonthly = monthsWithData > 0 ? currentYearTotal / monthsWithData : 0
  const projectedYearly = averageMonthly * 12

  return (
    <div className="animate-fade-in">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">Painel de Controle</h1>
        <p className="text-lg text-gray-600 dark:text-gray-400">Visão geral das suas contribuições</p>
      </header>

      {/* Cards de Metas (se configuradas) */}
      {(monthlyGoal > 0 || yearlyGoal > 0) && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {monthlyGoal > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 shadow-md shadow-amber-500/25">
                    <Goal className="w-5 h-5 text-white" strokeWidth={2} />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Meta Mensal</h3>
                </div>
                <span className={`text-sm font-medium px-2 py-1 rounded ${monthlyProgress >= 100 ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400' : 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'}`}>
                  {monthlyProgress.toFixed(0)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4 mb-3">
                <div 
                  className={`h-4 rounded-full transition-all duration-500 ${monthlyProgress >= 100 ? 'bg-green-500' : 'bg-primary-500'}`}
                  style={{ width: `${monthlyProgress}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                <span>{formatCurrency(currentMonthTotal)} contribuído</span>
                <span>Meta: {formatCurrency(monthlyGoal)}</span>
              </div>
            </div>
          )}

          {yearlyGoal > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-gradient-to-br from-yellow-400 to-amber-500 shadow-md shadow-yellow-500/25">
                    <Trophy className="w-5 h-5 text-white" strokeWidth={2} />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Meta Anual</h3>
                </div>
                <span className={`text-sm font-medium px-2 py-1 rounded ${yearlyProgress >= 100 ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400' : 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'}`}>
                  {yearlyProgress.toFixed(0)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4 mb-3">
                <div 
                  className={`h-4 rounded-full transition-all duration-500 ${yearlyProgress >= 100 ? 'bg-green-500' : 'bg-primary-500'}`}
                  style={{ width: `${yearlyProgress}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                <span>{formatCurrency(currentYearTotal)} contribuído</span>
                <span>Meta: {formatCurrency(yearlyGoal)}</span>
              </div>
              {projectedYearly > 0 && (
                <p className="mt-2 text-xs text-gray-500 dark:text-gray-500 flex items-center gap-1.5">
                  <LineChart className="w-3.5 h-3.5 text-violet-500" />
                  Projeção anual: {formatCurrency(projectedYearly)} (baseado na média mensal)
                </p>
              )}
            </div>
          )}
        </section>
      )}

      {/* Cards de resumo */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm flex items-center gap-4 hover:shadow-md hover:-translate-y-0.5 transition-all">
          <div className="w-14 h-14 flex items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-green-600 shadow-lg shadow-emerald-500/30">
            <Wallet className="w-7 h-7 text-white" strokeWidth={2} />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-bold text-gray-900 dark:text-white">{formatCurrency(metrics.totalContributions)}</span>
            <span className="text-sm text-gray-600 dark:text-gray-400">Total Contribuído</span>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm flex items-center gap-4 hover:shadow-md hover:-translate-y-0.5 transition-all">
          <div className="w-14 h-14 flex items-center justify-center rounded-xl bg-gradient-to-br from-blue-400 to-indigo-600 shadow-lg shadow-blue-500/30">
            <BarChart3 className="w-7 h-7 text-white" strokeWidth={2} />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-bold text-gray-900 dark:text-white">{metrics.contributionCount}</span>
            <span className="text-sm text-gray-600 dark:text-gray-400">Transações</span>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm flex items-center gap-4 hover:shadow-md hover:-translate-y-0.5 transition-all">
          <div className="w-14 h-14 flex items-center justify-center rounded-xl bg-gradient-to-br from-violet-400 to-purple-600 shadow-lg shadow-violet-500/30">
            <TrendingUp className="w-7 h-7 text-white" strokeWidth={2} />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-bold text-gray-900 dark:text-white">
              {formatCurrency(averageMoney(transactions.map(t => parseFloat(t.amount))))}
            </span>
            <span className="text-sm text-gray-600 dark:text-gray-400">Média por Transação</span>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm flex items-center gap-4 hover:shadow-md hover:-translate-y-0.5 transition-all">
          <div className="w-14 h-14 flex items-center justify-center rounded-xl bg-gradient-to-br from-pink-400 to-rose-600 shadow-lg shadow-pink-500/30">
            <Target className="w-7 h-7 text-white" strokeWidth={2} />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-bold text-gray-900 dark:text-white">
              {formatCurrency(metrics.yearlyTotals[currentYear] || 0)}
            </span>
            <span className="text-sm text-gray-600 dark:text-gray-400">Total {currentYear}</span>
          </div>
        </div>
      </section>

      {/* Gráficos */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 pb-2 border-b-2 border-primary-100 dark:border-primary-900">Contribuições Mensais ({currentYear})</h2>
          <div className="h-72 relative">
            <Bar 
              data={monthlyChartData} 
              options={{
                ...chartOptions,
                plugins: {
                  ...chartOptions.plugins,
                  tooltip: {
                    callbacks: {
                      label: (context) => formatCurrency(context.parsed.y)
                    }
                  }
                },
                scales: {
                  y: {
                    beginAtZero: true,
                    ticks: {
                      callback: (value) => formatCurrency(value)
                    }
                  }
                }
              }} 
            />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 pb-2 border-b-2 border-primary-100 dark:border-primary-900">Total por Ano</h2>
          <div className="h-72 relative">
            <Doughnut 
              data={yearlyChartData}
              options={{
                ...chartOptions,
                plugins: {
                  ...chartOptions.plugins,
                  tooltip: {
                    callbacks: {
                      label: (context) => `${context.label}: ${formatCurrency(context.parsed)}`
                    }
                  }
                }
              }}
            />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 pb-2 border-b-2 border-primary-100 dark:border-primary-900">Variação Anual (%)</h2>
          <div className="h-72 relative">
            {metrics.yearlyChanges.length > 1 ? (
              <Line 
                data={changeChartData}
                options={{
                  ...chartOptions,
                  plugins: {
                    ...chartOptions.plugins,
                    tooltip: {
                      callbacks: {
                        label: (context) => formatPercentage(context.parsed.y)
                      }
                    }
                  },
                  scales: {
                    y: {
                      ticks: {
                        callback: (value) => `${value}%`
                      }
                    }
                  }
                }}
              />
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400 dark:text-gray-500 text-center">
                <p>Insira transações em múltiplos anos para visualizar a variação.</p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 pb-2 border-b-2 border-primary-100 dark:border-primary-900">Média Mensal ({currentYear})</h2>
          <div className="h-72 relative">
            <Line 
              data={averageChartData}
              options={{
                ...chartOptions,
                plugins: {
                  ...chartOptions.plugins,
                  tooltip: {
                    callbacks: {
                      label: (context) => formatCurrency(context.parsed.y)
                    }
                  }
                },
                scales: {
                  y: {
                    beginAtZero: true,
                    ticks: {
                      callback: (value) => formatCurrency(value)
                    }
                  }
                }
              }}
            />
          </div>
        </div>
      </section>

      {/* Tabela de médias anuais */}
      <section className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6 pb-2 border-b-2 border-primary-100 dark:border-primary-900">Média por Ano</h2>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className="bg-primary-500 text-white font-semibold p-4 text-left first:rounded-tl-lg last:rounded-tr-lg">Ano</th>
                <th className="bg-primary-500 text-white font-semibold p-4 text-left">Total</th>
                <th className="bg-primary-500 text-white font-semibold p-4 text-left">Transações</th>
                <th className="bg-primary-500 text-white font-semibold p-4 text-left first:rounded-tl-lg last:rounded-tr-lg">Média</th>
              </tr>
            </thead>
            <tbody>
              {years.map(year => (
                <tr key={year} className="border-b border-gray-200 dark:border-gray-700 hover:bg-primary-100 dark:hover:bg-primary-900/30 transition-colors">
                  <td className="p-4 text-gray-900 dark:text-white">{year}</td>
                  <td className="p-4 text-gray-900 dark:text-white">{formatCurrency(metrics.yearlyTotals[year])}</td>
                  <td className="p-4 text-gray-900 dark:text-white">
                    {transactions.filter(t => getYear(t.date) === parseInt(year)).length}
                  </td>
                  <td className="p-4 text-gray-900 dark:text-white">{formatCurrency(metrics.yearlyAverages[year])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

export default Dashboard
