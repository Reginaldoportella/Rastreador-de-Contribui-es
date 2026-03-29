import { useState, useMemo, useRef } from 'react'
import { useTransactions } from '../context/TransactionContext'
import { useSettings } from '../context/SettingsContext'
import { validateTransaction } from '../utils/validation'
import { formatCurrency } from '../utils/currency'
import { formatDateBR, getTodayISO } from '../utils/date'
import { Icon } from '@/lib/icons'
import ConfirmModal from '../components/ConfirmModal'

function Transactions() {
  const { 
    transactions, 
    addTransaction, 
    updateTransaction, 
    deleteTransaction, 
    isLoaded,
    filters,
    updateFilters,
    clearFilters,
    getFilteredTransactions,
    addReceipt,
    getReceipt,
    removeReceipt,
    getUniqueBeneficiaries
  } = useTransactions()

  const { settings, addFavorite, removeFavorite, isFavorite } = useSettings()

  // Estado do formulário
  const [formData, setFormData] = useState({
    date: getTodayISO(),
    beneficiary: '',
    amount: '',
    memo: '',
    category: 'other',
    tags: [],
    notes: '',
    isRecurring: false,
    recurringDay: 1
  })

  // Estados de UI
  const [editingId, setEditingId] = useState(null)
  const [errors, setErrors] = useState([])
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, transactionId: null })
  const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' })
  const [showFilters, setShowFilters] = useState(false)
  const [showReceipt, setShowReceipt] = useState(null)
  const [expandedRow, setExpandedRow] = useState(null)
  
  const fileInputRef = useRef(null)
  const receiptInputRef = useRef(null)

  // Transações filtradas e ordenadas
  const filteredTransactions = getFilteredTransactions()
  
  const sortedTransactions = useMemo(() => {
    const sorted = [...filteredTransactions]
    sorted.sort((a, b) => {
      let aValue = a[sortConfig.key]
      let bValue = b[sortConfig.key]

      if (sortConfig.key === 'amount') {
        aValue = parseFloat(aValue) || 0
        bValue = parseFloat(bValue) || 0
      } else if (sortConfig.key === 'date') {
        aValue = new Date(aValue)
        bValue = new Date(bValue)
      } else {
        aValue = (aValue || '').toString().toLowerCase()
        bValue = (bValue || '').toString().toLowerCase()
      }

      if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1
      if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1
      return 0
    })
    return sorted
  }, [filteredTransactions, sortConfig])

  // Handlers de ordenação
  const handleSort = (key) => {
    setSortConfig(prevConfig => ({
      key,
      direction: prevConfig.key === key && prevConfig.direction === 'asc' ? 'desc' : 'asc'
    }))
  }

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return '↕️'
    return sortConfig.direction === 'asc' ? '↑' : '↓'
  }

  // Handler de mudanças no formulário
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({ 
      ...prev, 
      [name]: type === 'checkbox' ? checked : value 
    }))
    if (errors.length > 0) {
      setErrors([])
    }
  }

  // Handler de tags
  const handleTagToggle = (tagId) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.includes(tagId) 
        ? prev.tags.filter(t => t !== tagId)
        : [...prev.tags, tagId]
    }))
  }

  // Limpar formulário
  const handleClear = () => {
    setFormData({
      date: getTodayISO(),
      beneficiary: '',
      amount: '',
      memo: '',
      category: 'other',
      tags: [],
      notes: '',
      isRecurring: false,
      recurringDay: 1
    })
    setEditingId(null)
    setErrors([])
  }

  // Submit do formulário
  const handleSubmit = (e) => {
    e.preventDefault()
    const validation = validateTransaction(formData)
    if (!validation.isValid) {
      setErrors(validation.errors)
      return
    }

    if (editingId) {
      updateTransaction(editingId, formData)
    } else {
      addTransaction(formData)
    }
    handleClear()
  }

  // Editar transação
  const handleEdit = (transaction) => {
    setFormData({
      date: transaction.date,
      beneficiary: transaction.beneficiary,
      amount: transaction.amount.toString(),
      memo: transaction.memo || '',
      category: transaction.category || 'other',
      tags: transaction.tags || [],
      notes: transaction.notes || '',
      isRecurring: transaction.isRecurring || false,
      recurringDay: transaction.recurringDay || 1
    })
    setEditingId(transaction.id)
    setErrors([])
    document.querySelector('.transaction-form')?.scrollIntoView({ behavior: 'smooth' })
  }

  // Handlers de exclusão
  const handleDeleteClick = (transactionId) => {
    setDeleteModal({ isOpen: true, transactionId })
  }

  const handleDeleteConfirm = () => {
    if (deleteModal.transactionId) {
      deleteTransaction(deleteModal.transactionId)
    }
    setDeleteModal({ isOpen: false, transactionId: null })
  }

  const handleDeleteCancel = () => {
    setDeleteModal({ isOpen: false, transactionId: null })
  }

  // Handler de recibos
  const handleReceiptUpload = (transactionId, e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      addReceipt(transactionId, event.target?.result)
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  // Handler de favoritos
  const handleToggleFavorite = (beneficiary) => {
    if (isFavorite(beneficiary)) {
      removeFavorite(beneficiary)
    } else {
      addFavorite(beneficiary)
    }
  }

  // Gerar PDF
  const handleGeneratePDF = () => {
    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Relatório de Transações</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          h1 { color: #333; border-bottom: 2px solid #4CAF50; padding-bottom: 10px; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
          th { background-color: #4CAF50; color: white; }
          tr:nth-child(even) { background-color: #f9f9f9; }
          .total { margin-top: 20px; font-size: 18px; font-weight: bold; }
          .date { color: #666; font-size: 12px; }
          .tag { display: inline-block; padding: 2px 8px; border-radius: 12px; font-size: 11px; margin: 2px; background: #e5e7eb; }
        </style>
      </head>
      <body>
        <h1>Relatório de Contribuições</h1>
        <p class="date">Gerado em: ${formatDateBR(new Date())}</p>
        <table>
          <thead>
            <tr>
              <th>Data</th>
              <th>Beneficiário</th>
              <th>Categoria</th>
              <th>Valor</th>
              <th>Descrição</th>
            </tr>
          </thead>
          <tbody>
            ${sortedTransactions.map(t => `
              <tr>
                <td>${formatDateBR(t.date)}</td>
                <td>${t.beneficiary}</td>
                <td>${settings.categories.find(c => c.id === t.category)?.name || '-'}</td>
                <td>${formatCurrency(t.amount)}</td>
                <td>${t.memo || '-'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <p class="total">Total: ${formatCurrency(sortedTransactions.reduce((sum, t) => sum + parseFloat(t.amount), 0))}</p>
      </body>
      </html>
    `
    const printWindow = window.open('', '_blank')
    if (printWindow) {
      printWindow.document.write(printContent)
      printWindow.document.close()
      printWindow.print()
    }
  }

  // Obter categoria
  const getCategoryInfo = (categoryId) => {
    return settings.categories.find(c => c.id === categoryId) || { name: 'Outros', icon: 'package', color: '#6B7280' }
  }

  // Obter tag
  const getTagInfo = (tagId) => {
    return settings.tags.find(t => t.id === tagId) || { name: tagId, color: '#6B7280' }
  }

  if (!isLoaded) {
    return (
      <div className="animate-fade-in">
        <div className="flex items-center justify-center min-h-[300px] text-lg text-gray-600 dark:text-gray-400">Carregando transações...</div>
      </div>
    )
  }

  return (
    <div className="animate-fade-in">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">Transações</h1>
        <p className="text-lg text-gray-600 dark:text-gray-400">Gerencie suas contribuições</p>
      </header>

      {/* Formulário de entrada */}
      <section className="transaction-form bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm mb-8">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6 pb-2 border-b-2 border-primary-100 dark:border-primary-900">
          {editingId ? '✏️ Modificar Transação' : '➕ Nova Transação'}
        </h2>
        
        <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
          {/* Linha 1: Data, Beneficiário */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-1">
              <label htmlFor="date" className="font-medium text-gray-900 dark:text-white text-sm">Data</label>
              <input
                type="date"
                id="date"
                name="date"
                value={formData.date}
                onChange={handleInputChange}
                className="px-4 py-2 text-base border-2 border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="beneficiary" className="font-medium text-gray-900 dark:text-white text-sm">
                Beneficiário
                {formData.beneficiary && (
                  <button
                    type="button"
                    onClick={() => handleToggleFavorite(formData.beneficiary)}
                    className="ml-2 text-yellow-500 hover:scale-110 transition-transform"
                    title={isFavorite(formData.beneficiary) ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
                  >
                    {isFavorite(formData.beneficiary) ? '⭐' : '☆'}
                  </button>
                )}
              </label>
              <input
                type="text"
                id="beneficiary"
                name="beneficiary"
                value={formData.beneficiary}
                onChange={handleInputChange}
                list="beneficiaries-list"
                placeholder="Ex: Cruz Vermelha"
                className="px-4 py-2 text-base border-2 border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
              />
              <datalist id="beneficiaries-list">
                {settings.favorites.map(f => (
                  <option key={f} value={f}>⭐ {f}</option>
                ))}
                {getUniqueBeneficiaries().filter(b => !settings.favorites.includes(b)).map(b => (
                  <option key={b} value={b} />
                ))}
              </datalist>
            </div>
          </div>

          {/* Linha 2: Valor, Categoria */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-1">
              <label htmlFor="amount" className="font-medium text-gray-900 dark:text-white text-sm">Valor (R$)</label>
              <input
                type="text"
                id="amount"
                name="amount"
                value={formData.amount}
                onChange={handleInputChange}
                placeholder="Ex: 150.00"
                className="px-4 py-2 text-base border-2 border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="category" className="font-medium text-gray-900 dark:text-white text-sm">Categoria</label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                className="px-4 py-2 text-base border-2 border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
              >
                {settings.categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Linha 3: Memorando */}
          <div className="flex flex-col gap-1">
            <label htmlFor="memo" className="font-medium text-gray-900 dark:text-white text-sm">Memorando</label>
            <input
              type="text"
              id="memo"
              name="memo"
              value={formData.memo}
              onChange={handleInputChange}
              placeholder="Descrição curta"
              className="px-4 py-2 text-base border-2 border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
            />
          </div>

          {/* Tags */}
          <div className="flex flex-col gap-2">
            <label className="font-medium text-gray-900 dark:text-white text-sm">Tags</label>
            <div className="flex flex-wrap gap-2">
              {settings.tags.map(tag => (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => handleTagToggle(tag.id)}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${
                    formData.tags.includes(tag.id)
                      ? 'text-white ring-2 ring-offset-2 ring-gray-300'
                      : 'opacity-50 hover:opacity-75'
                  }`}
                  style={{ backgroundColor: tag.color }}
                >
                  {tag.name}
                </button>
              ))}
            </div>
          </div>

          {/* Notas */}
          <div className="flex flex-col gap-1">
            <label htmlFor="notes" className="font-medium text-gray-900 dark:text-white text-sm">Notas/Observações</label>
            <textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              placeholder="Observações adicionais..."
              rows={2}
              className="px-4 py-2 text-base border-2 border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:border-primary-500 focus:ring-2 focus:ring-primary-100 resize-none"
            />
          </div>

          {/* Recorrência */}
          <div className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                name="isRecurring"
                checked={formData.isRecurring}
                onChange={handleInputChange}
                className="w-5 h-5 rounded text-primary-500 focus:ring-primary-500"
              />
              <span className="font-medium text-gray-900 dark:text-white">🔄 Contribuição Recorrente</span>
            </label>
            {formData.isRecurring && (
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600 dark:text-gray-400">Dia do mês:</span>
                <input
                  type="number"
                  name="recurringDay"
                  min="1"
                  max="31"
                  value={formData.recurringDay}
                  onChange={handleInputChange}
                  className="w-16 px-2 py-1 border-2 border-gray-200 dark:border-gray-600 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                />
              </div>
            )}
          </div>

          {/* Erros */}
          {errors.length > 0 && (
            <div className="bg-red-50 dark:bg-red-900/30 border border-red-500 rounded-lg p-4">
              <div className="flex items-center gap-2 font-semibold text-red-500 mb-2">
                <span>⚠️</span>
                <span>Por favor, corrija os seguintes erros:</span>
              </div>
              <ul className="list-disc pl-6 text-red-500">
                {errors.map((error, index) => (
                  <li key={index}>{error}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Botões */}
          <div className="flex gap-4 justify-end pt-4 border-t border-gray-200 dark:border-gray-700 flex-col md:flex-row">
            <button type="button" className="btn btn-secondary w-full md:w-auto" onClick={handleClear}>
              Limpar
            </button>
            <button type="submit" className="btn btn-primary w-full md:w-auto">
              {editingId ? 'Modificar' : 'Adicionar'}
            </button>
          </div>
        </form>
      </section>

      {/* Filtros Avançados */}
      <section className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm mb-4">
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 text-gray-700 dark:text-gray-300 font-medium"
        >
          <span>🔍</span>
          Filtros Avançados
          <span className={`transition-transform ${showFilters ? 'rotate-180' : ''}`}>▼</span>
          {Object.values(filters).some(v => v && (Array.isArray(v) ? v.length > 0 : true)) && (
            <span className="bg-primary-500 text-white text-xs px-2 py-0.5 rounded-full">Ativos</span>
          )}
        </button>
        
        {showFilters && (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">Data Inicial</label>
              <input
                type="date"
                value={filters.startDate}
                onChange={(e) => updateFilters({ startDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">Data Final</label>
              <input
                type="date"
                value={filters.endDate}
                onChange={(e) => updateFilters({ endDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">Categoria</label>
              <select
                value={filters.category}
                onChange={(e) => updateFilters({ category: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="">Todas</option>
                {settings.categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">Beneficiário</label>
              <select
                value={filters.beneficiary}
                onChange={(e) => updateFilters({ beneficiary: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="">Todos</option>
                {getUniqueBeneficiaries().map(b => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">Valor Mínimo</label>
              <input
                type="number"
                value={filters.minAmount}
                onChange={(e) => updateFilters({ minAmount: e.target.value })}
                placeholder="0.00"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">Valor Máximo</label>
              <input
                type="number"
                value={filters.maxAmount}
                onChange={(e) => updateFilters({ maxAmount: e.target.value })}
                placeholder="0.00"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">Busca</label>
              <input
                type="text"
                value={filters.search}
                onChange={(e) => updateFilters({ search: e.target.value })}
                placeholder="Buscar..."
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={clearFilters}
                className="btn btn-secondary w-full"
              >
                Limpar Filtros
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Tabela de Transações */}
      <section className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
        <div className="flex items-center justify-between gap-4 mb-6 pb-2 border-b-2 border-primary-100 dark:border-primary-900 flex-wrap">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            📒 Livro-Razão 
            <span className="text-sm font-normal text-gray-500 dark:text-gray-400 ml-2">
              ({sortedTransactions.length} {sortedTransactions.length === 1 ? 'transação' : 'transações'})
            </span>
          </h2>
          <button 
            className="btn btn-outline"
            onClick={handleGeneratePDF}
            disabled={sortedTransactions.length === 0}
          >
            📄 Gerar PDF
          </button>
        </div>

        {sortedTransactions.length === 0 ? (
          <div className="text-center py-12 text-gray-600 dark:text-gray-400">
            <span className="text-6xl mb-4 block">📝</span>
            <p className="text-lg mb-2">Nenhuma transação encontrada.</p>
            <p className="text-sm text-gray-400 dark:text-gray-500">
              {transactions.length > 0 ? 'Tente ajustar os filtros.' : 'Adicione sua primeira contribuição.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse min-w-[800px]">
              <thead>
                <tr>
                  <th 
                    onClick={() => handleSort('date')}
                    className="bg-primary-500 text-white font-semibold p-4 text-left first:rounded-tl-lg cursor-pointer hover:bg-primary-700"
                  >
                    Data {getSortIcon('date')}
                  </th>
                  <th 
                    onClick={() => handleSort('beneficiary')}
                    className="bg-primary-500 text-white font-semibold p-4 text-left cursor-pointer hover:bg-primary-700"
                  >
                    Beneficiário {getSortIcon('beneficiary')}
                  </th>
                  <th className="bg-primary-500 text-white font-semibold p-4 text-left">Categoria</th>
                  <th 
                    onClick={() => handleSort('amount')}
                    className="bg-primary-500 text-white font-semibold p-4 text-left cursor-pointer hover:bg-primary-700"
                  >
                    Valor {getSortIcon('amount')}
                  </th>
                  <th className="bg-primary-500 text-white font-semibold p-4 text-left">Tags</th>
                  <th className="bg-primary-500 text-white font-semibold p-4 text-left last:rounded-tr-lg">Ações</th>
                </tr>
              </thead>
              <tbody>
                {sortedTransactions.map((t, index) => {
                  const category = getCategoryInfo(t.category)
                  const receipt = getReceipt(t.id)
                  const isExpanded = expandedRow === t.id
                  
                  return (
                    <>
                      <tr 
                        key={t.id}
                        className={`border-b border-gray-200 dark:border-gray-700 hover:bg-primary-100 dark:hover:bg-primary-900/30 transition-colors cursor-pointer
                          ${index % 2 === 0 ? 'bg-white dark:bg-gray-800' : 'bg-gray-50 dark:bg-gray-800/50'}`}
                        onClick={() => setExpandedRow(isExpanded ? null : t.id)}
                      >
                        <td className="p-4 text-gray-900 dark:text-white">
                          {formatDateBR(t.date)}
                          {t.isRecurring && <span className="ml-1" title="Recorrente">🔄</span>}
                        </td>
                        <td className="p-4 text-gray-900 dark:text-white">
                          {isFavorite(t.beneficiary) && <span className="mr-1">⭐</span>}
                          {t.beneficiary}
                        </td>
                        <td className="p-4">
                          <span 
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs text-white"
                            style={{ backgroundColor: category.color }}
                          >
                            <Icon name={category.icon} size={12} /> {category.name}
                          </span>
                        </td>
                        <td className="p-4 font-mono font-semibold text-primary-700 dark:text-primary-400">
                          {formatCurrency(t.amount)}
                        </td>
                        <td className="p-4">
                          <div className="flex flex-wrap gap-1">
                            {(t.tags || []).map(tagId => {
                              const tag = getTagInfo(tagId)
                              return (
                                <span 
                                  key={tagId}
                                  className="px-2 py-0.5 rounded-full text-xs text-white"
                                  style={{ backgroundColor: tag.color }}
                                >
                                  {tag.name}
                                </span>
                              )
                            })}
                            {receipt && <span title="Tem recibo">📎</span>}
                          </div>
                        </td>
                        <td className="p-4 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                          <button
                            className="p-2 text-blue-500 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded"
                            onClick={() => handleEdit(t)}
                            title="Editar"
                          >
                            ✏️
                          </button>
                          <button
                            className="p-2 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30 rounded"
                            onClick={() => handleDeleteClick(t.id)}
                            title="Excluir"
                          >
                            🗑️
                          </button>
                          <label className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded cursor-pointer inline-block">
                            📎
                            <input
                              type="file"
                              accept="image/*,.pdf"
                              className="hidden"
                              onChange={(e) => handleReceiptUpload(t.id, e)}
                            />
                          </label>
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr className="bg-gray-50 dark:bg-gray-700/50">
                          <td colSpan="6" className="p-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm text-gray-600 dark:text-gray-400"><strong>Memorando:</strong> {t.memo || '-'}</p>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mt-2"><strong>Notas:</strong> {t.notes || '-'}</p>
                              </div>
                              {receipt && (
                                <div>
                                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2"><strong>Recibo:</strong></p>
                                  {receipt.startsWith('data:image') ? (
                                    <img src={receipt} alt="Recibo" className="max-w-xs max-h-32 rounded border" />
                                  ) : (
                                    <a href={receipt} target="_blank" rel="noopener noreferrer" className="text-primary-500 hover:underline">
                                      📄 Ver PDF
                                    </a>
                                  )}
                                  <button
                                    onClick={() => removeReceipt(t.id)}
                                    className="ml-2 text-red-500 text-sm hover:underline"
                                  >
                                    Remover
                                  </button>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  )
                })}
              </tbody>
              <tfoot>
                <tr className="bg-primary-100 dark:bg-primary-900/30">
                  <td colSpan="3" className="p-4 text-lg font-bold text-gray-900 dark:text-white">Total</td>
                  <td className="p-4 font-mono font-bold text-primary-700 dark:text-primary-400 text-lg">
                    {formatCurrency(sortedTransactions.reduce((sum, t) => sum + parseFloat(t.amount), 0))}
                  </td>
                  <td colSpan="2"></td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </section>

      {/* Modal de Exclusão */}
      <ConfirmModal
        isOpen={deleteModal.isOpen}
        title="Confirmar Exclusão"
        message="Tem certeza que deseja excluir esta transação? Esta ação não pode ser desfeita."
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />
    </div>
  )
}

export default Transactions
