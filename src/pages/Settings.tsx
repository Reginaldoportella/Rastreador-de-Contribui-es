import { useState, useRef } from 'react'
import { useSettings } from '../context/SettingsContext'
import { useTransactions } from '../context/TransactionContext'
import { formatCurrency } from '../utils/currency'
import { Icon, categoryIcons } from '@/lib/icons'
import { Target, Tags, Bookmark, Bell, HardDrive, Megaphone, Check, X, Pencil, Trash2, Lightbulb, Upload, Download, FileText, FileSpreadsheet, FolderOpen, BarChart3, AlertTriangle, TrendingUp } from 'lucide-react'
import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'
import type { LucideIcon } from 'lucide-react'

function Settings() {
  const { 
    settings, 
    setMonthlyGoal, 
    setYearlyGoal,
    addCategory,
    updateCategory,
    deleteCategory,
    addTag,
    updateTag,
    deleteTag,
    addReminder,
    updateReminder,
    deleteReminder,
    toggleReminder,
    updateNotificationSettings,
    exportSettings,
    importSettings
  } = useSettings()

  const { 
    transactions, 
    exportData, 
    importData,
    getUniqueBeneficiaries
  } = useTransactions()

  // Estados locais
  const [activeTab, setActiveTab] = useState('goals')
  const [newCategory, setNewCategory] = useState({ name: '', icon: 'package', color: '#6B7280' })
  const [newTag, setNewTag] = useState({ name: '', color: '#3B82F6' })
  const [newReminder, setNewReminder] = useState({ 
    beneficiary: '', 
    amount: '', 
    frequency: 'monthly', 
    day: 1 
  })
  const [editingCategory, setEditingCategory] = useState(null)
  const [editingTag, setEditingTag] = useState(null)
  const fileInputRef = useRef(null)

  // Tabs disponíveis
  const tabs: { id: string; name: string; icon: LucideIcon }[] = [
    { id: 'goals', name: 'Metas', icon: Target },
    { id: 'categories', name: 'Categorias', icon: Tags },
    { id: 'tags', name: 'Tags', icon: Bookmark },
    { id: 'reminders', name: 'Lembretes', icon: Bell },
    { id: 'data', name: 'Dados', icon: HardDrive },
    { id: 'notifications', name: 'Notificações', icon: Megaphone }
  ]

  // === HANDLERS DE METAS ===
  const handleMonthlyGoalChange = (e) => {
    setMonthlyGoal(e.target.value)
  }

  const handleYearlyGoalChange = (e) => {
    setYearlyGoal(e.target.value)
  }

  // === HANDLERS DE CATEGORIAS ===
  const handleAddCategory = () => {
    if (newCategory.name.trim()) {
      addCategory(newCategory)
      setNewCategory({ name: '', icon: '📦', color: '#6B7280' })
    }
  }

  const handleUpdateCategory = (id) => {
    if (editingCategory && editingCategory.name.trim()) {
      updateCategory(id, editingCategory)
      setEditingCategory(null)
    }
  }

  const handleDeleteCategory = (id) => {
    if (window.confirm('Tem certeza que deseja excluir esta categoria?')) {
      deleteCategory(id)
    }
  }

  // === HANDLERS DE TAGS ===
  const handleAddTag = () => {
    if (newTag.name.trim()) {
      addTag(newTag)
      setNewTag({ name: '', color: '#3B82F6' })
    }
  }

  const handleUpdateTag = (id) => {
    if (editingTag && editingTag.name.trim()) {
      updateTag(id, editingTag)
      setEditingTag(null)
    }
  }

  const handleDeleteTag = (id) => {
    if (window.confirm('Tem certeza que deseja excluir esta tag?')) {
      deleteTag(id)
    }
  }

  // === HANDLERS DE LEMBRETES ===
  const handleAddReminder = () => {
    if (newReminder.beneficiary && newReminder.amount) {
      addReminder(newReminder)
      setNewReminder({ beneficiary: '', amount: '', frequency: 'monthly', day: 1 })
    }
  }

  // === HANDLERS DE IMPORTAR/EXPORTAR ===
  const handleExportJSON = () => {
    const data = exportData()
    const blob = new Blob([data], { type: 'application/json' })
    saveAs(blob, `contribuicoes_backup_${new Date().toISOString().split('T')[0]}.json`)
  }

  const handleExportExcel = () => {
    const worksheetData = transactions.map(t => ({
      'Data': t.date,
      'Beneficiário': t.beneficiary,
      'Valor': t.amount,
      'Descrição': t.memo || '',
      'Categoria': settings.categories.find(c => c.id === t.category)?.name || t.category,
      'Tags': (t.tags || []).join(', '),
      'Notas': t.notes || '',
      'Recorrente': t.isRecurring ? 'Sim' : 'Não'
    }))

    const worksheet = XLSX.utils.json_to_sheet(worksheetData)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Contribuições')
    
    // Ajustar largura das colunas
    worksheet['!cols'] = [
      { wch: 12 }, // Data
      { wch: 25 }, // Beneficiário
      { wch: 12 }, // Valor
      { wch: 30 }, // Descrição
      { wch: 15 }, // Categoria
      { wch: 20 }, // Tags
      { wch: 30 }, // Notas
      { wch: 10 }  // Recorrente
    ]

    XLSX.writeFile(workbook, `contribuicoes_${new Date().toISOString().split('T')[0]}.xlsx`)
  }

  const handleImportJSON = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const data = event.target?.result
        const success = importData(data)
        if (success) {
          importSettings(JSON.parse(data).settings || {})
          alert('Dados importados com sucesso!')
        } else {
          alert('Erro ao importar dados. Verifique o formato do arquivo.')
        }
      } catch (error) {
        alert('Erro ao importar dados: ' + error.message)
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  // Ícones disponíveis para categorias
  const availableIcons = categoryIcons

  // Cores pré-definidas
  const presetColors = ['#EF4444', '#F59E0B', '#22C55E', '#3B82F6', '#8B5CF6', '#EC4899', '#6366F1', '#6B7280']

  return (
    <div className="animate-[fade-in_0.3s_ease]">
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Configurações
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Personalize sua experiência e gerencie seus dados
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-6 border-b border-gray-200 dark:border-gray-700 pb-4">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all
              ${activeTab === tab.id 
                ? 'bg-primary-500 text-white' 
                : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
          >
            <tab.icon className="h-4 w-4" />
            <span className="hidden sm:inline">{tab.name}</span>
          </button>
        ))}
      </div>

      {/* Conteúdo das Tabs */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 transition-colors">
        
        {/* === METAS === */}
        {activeTab === 'goals' && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Target className="h-5 w-5 text-primary-500" /> Metas de Contribuição
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Meta Mensal
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-gray-500">R$</span>
                  <input
                    type="number"
                    value={settings.goals.monthly || ''}
                    onChange={handleMonthlyGoalChange}
                    placeholder="0,00"
                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  Defina quanto você deseja contribuir por mês
                </p>
              </div>

              <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Meta Anual
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-gray-500">R$</span>
                  <input
                    type="number"
                    value={settings.goals.yearly || ''}
                    onChange={handleYearlyGoalChange}
                    placeholder="0,00"
                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  Defina sua meta de contribuição anual
                </p>
              </div>
            </div>

            <div className="p-4 bg-primary-50 dark:bg-primary-900/30 rounded-lg">
              <h3 className="font-medium text-primary-700 dark:text-primary-300 mb-2 flex items-center gap-2">
                <Lightbulb className="h-4 w-4" /> Dica
              </h3>
              <p className="text-sm text-primary-600 dark:text-primary-400">
                As metas ajudam você a manter o compromisso com suas contribuições. 
                O progresso será mostrado no painel principal.
              </p>
            </div>
          </div>
        )}

        {/* === CATEGORIAS === */}
        {activeTab === 'categories' && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Tags className="h-5 w-5 text-primary-500" /> Categorias Personalizadas
            </h2>

            {/* Adicionar nova categoria */}
            <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <h3 className="font-medium text-gray-900 dark:text-white mb-4">Adicionar Categoria</h3>
              <div className="flex flex-wrap gap-4 items-end">
                <div>
                  <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">Nome</label>
                  <input
                    type="text"
                    value={newCategory.name}
                    onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                    placeholder="Nome da categoria"
                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">Ícone</label>
                  <div className="flex flex-wrap gap-1">
                    {availableIcons.map(iconName => (
                      <button
                        key={iconName}
                        onClick={() => setNewCategory({ ...newCategory, icon: iconName })}
                        className={`w-8 h-8 rounded flex items-center justify-center ${newCategory.icon === iconName ? 'bg-primary-500 text-white ring-2 ring-primary-300' : 'bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300'}`}
                      >
                        <Icon name={iconName} size={16} />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">Cor</label>
                  <div className="flex gap-1">
                    {presetColors.map(color => (
                      <button
                        key={color}
                        onClick={() => setNewCategory({ ...newCategory, color })}
                        className={`w-8 h-8 rounded-full ${newCategory.color === color ? 'ring-2 ring-offset-2 ring-gray-400' : ''}`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
                <button
                  onClick={handleAddCategory}
                  className="btn btn-primary"
                >
                  Adicionar
                </button>
              </div>
            </div>

            {/* Lista de categorias */}
            <div className="space-y-2">
              {settings.categories.map(cat => (
                <div key={cat.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  {editingCategory?.id === cat.id ? (
                    <div className="flex-1 flex flex-wrap gap-2 items-center">
                      <input
                        type="text"
                        value={editingCategory.name}
                        onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                        className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                      />
                      <select
                        value={editingCategory.icon}
                        onChange={(e) => setEditingCategory({ ...editingCategory, icon: e.target.value })}
                        className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800"
                      >
                        {availableIcons.map(iconName => (
                          <option key={iconName} value={iconName}>{iconName}</option>
                        ))}
                      </select>
                      <input
                        type="color"
                        value={editingCategory.color}
                        onChange={(e) => setEditingCategory({ ...editingCategory, color: e.target.value })}
                        className="w-8 h-8 rounded cursor-pointer"
                      />
                      <button onClick={() => handleUpdateCategory(cat.id)} className="text-green-500 hover:text-green-600"><Check className="h-4 w-4" /></button>
                      <button onClick={() => setEditingCategory(null)} className="text-red-500 hover:text-red-600"><X className="h-4 w-4" /></button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-3">
                        <Icon name={cat.icon} size={20} className="text-gray-700 dark:text-gray-300" />
                        <span className="font-medium text-gray-900 dark:text-white">{cat.name}</span>
                        <span className="w-4 h-4 rounded-full" style={{ backgroundColor: cat.color }}></span>
                      </div>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => setEditingCategory(cat)}
                          className="text-blue-500 hover:text-blue-600"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => handleDeleteCategory(cat.id)}
                          className="text-red-500 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* === TAGS === */}
        {activeTab === 'tags' && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Bookmark className="h-5 w-5 text-primary-500" /> Tags
            </h2>

            {/* Adicionar nova tag */}
            <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <h3 className="font-medium text-gray-900 dark:text-white mb-4">Adicionar Tag</h3>
              <div className="flex flex-wrap gap-4 items-end">
                <div>
                  <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">Nome</label>
                  <input
                    type="text"
                    value={newTag.name}
                    onChange={(e) => setNewTag({ ...newTag, name: e.target.value })}
                    placeholder="Nome da tag"
                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">Cor</label>
                  <div className="flex gap-1">
                    {presetColors.map(color => (
                      <button
                        key={color}
                        onClick={() => setNewTag({ ...newTag, color })}
                        className={`w-8 h-8 rounded-full ${newTag.color === color ? 'ring-2 ring-offset-2 ring-gray-400' : ''}`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
                <button
                  onClick={handleAddTag}
                  className="btn btn-primary"
                >
                  Adicionar
                </button>
              </div>
            </div>

            {/* Lista de tags */}
            <div className="flex flex-wrap gap-2">
              {settings.tags.map(tag => (
                <div key={tag.id} className="flex items-center gap-2 px-3 py-2 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  {editingTag?.id === tag.id ? (
                    <>
                      <input
                        type="text"
                        value={editingTag.name}
                        onChange={(e) => setEditingTag({ ...editingTag, name: e.target.value })}
                        className="w-24 px-2 py-1 border rounded text-sm bg-white dark:bg-gray-800"
                      />
                      <input
                        type="color"
                        value={editingTag.color}
                        onChange={(e) => setEditingTag({ ...editingTag, color: e.target.value })}
                        className="w-6 h-6 rounded cursor-pointer"
                      />
                      <button onClick={() => handleUpdateTag(tag.id)} className="text-green-500"><Check className="h-4 w-4" /></button>
                      <button onClick={() => setEditingTag(null)} className="text-red-500"><X className="h-4 w-4" /></button>
                    </>
                  ) : (
                    <>
                      <span 
                        className="px-2 py-1 rounded text-white text-sm font-medium"
                        style={{ backgroundColor: tag.color }}
                      >
                        {tag.name}
                      </span>
                      <button onClick={() => setEditingTag(tag)} className="text-blue-500 text-sm"><Pencil className="h-3 w-3" /></button>
                      <button onClick={() => handleDeleteTag(tag.id)} className="text-red-500 text-sm"><Trash2 className="h-3 w-3" /></button>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* === LEMBRETES === */}
        {activeTab === 'reminders' && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Bell className="h-5 w-5 text-primary-500" /> Lembretes de Contribuição
            </h2>

            {/* Adicionar novo lembrete */}
            <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <h3 className="font-medium text-gray-900 dark:text-white mb-4">Novo Lembrete</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">Beneficiário</label>
                  <select
                    value={newReminder.beneficiary}
                    onChange={(e) => setNewReminder({ ...newReminder, beneficiary: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  >
                    <option value="">Selecione...</option>
                    {getUniqueBeneficiaries().map(b => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                    <option value="__custom">+ Outro</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">Valor</label>
                  <input
                    type="number"
                    value={newReminder.amount}
                    onChange={(e) => setNewReminder({ ...newReminder, amount: e.target.value })}
                    placeholder="0,00"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">Frequência</label>
                  <select
                    value={newReminder.frequency}
                    onChange={(e) => setNewReminder({ ...newReminder, frequency: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  >
                    <option value="weekly">Semanal</option>
                    <option value="monthly">Mensal</option>
                    <option value="quarterly">Trimestral</option>
                    <option value="yearly">Anual</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">Dia</label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    value={newReminder.day}
                    onChange={(e) => setNewReminder({ ...newReminder, day: parseInt(e.target.value) })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  />
                </div>
              </div>
              <button
                onClick={handleAddReminder}
                className="btn btn-primary mt-4"
              >
                Adicionar Lembrete
              </button>
            </div>

            {/* Lista de lembretes */}
            <div className="space-y-2">
              {settings.reminders.length === 0 ? (
                <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                  Nenhum lembrete configurado
                </p>
              ) : (
                settings.reminders.map(reminder => (
                  <div key={reminder.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => toggleReminder(reminder.id)}
                        className={`w-10 h-6 rounded-full transition-colors ${reminder.active ? 'bg-primary-500' : 'bg-gray-300 dark:bg-gray-600'}`}
                      >
                        <span className={`block w-4 h-4 bg-white rounded-full transition-transform ${reminder.active ? 'translate-x-5' : 'translate-x-1'}`}></span>
                      </button>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">{reminder.beneficiary}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {formatCurrency(reminder.amount)} - {reminder.frequency === 'monthly' ? 'Mensal' : reminder.frequency === 'weekly' ? 'Semanal' : reminder.frequency === 'quarterly' ? 'Trimestral' : 'Anual'} (dia {reminder.day})
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => deleteReminder(reminder.id)}
                      className="text-red-500 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* === DADOS === */}
        {activeTab === 'data' && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <HardDrive className="h-5 w-5 text-primary-500" /> Gerenciar Dados
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Exportar */}
              <div className="p-6 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <h3 className="font-medium text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <Upload className="h-4 w-4" /> Exportar Dados
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Faça backup dos seus dados para mantê-los seguros
                </p>
                <div className="flex flex-col gap-3">
                  <button
                    onClick={handleExportJSON}
                    className="btn btn-primary justify-center"
                  >
                    <FileText className="h-4 w-4 mr-2" /> Exportar JSON (Backup Completo)
                  </button>
                  <button
                    onClick={handleExportExcel}
                    className="btn btn-secondary justify-center"
                  >
                    <FileSpreadsheet className="h-4 w-4 mr-2" /> Exportar Excel
                  </button>
                </div>
              </div>

              {/* Importar */}
              <div className="p-6 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <h3 className="font-medium text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <Download className="h-4 w-4" /> Importar Dados
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Restaure seus dados a partir de um backup JSON
                </p>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImportJSON}
                  ref={fileInputRef}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="btn btn-outline justify-center w-full"
                >
                  <FolderOpen className="h-4 w-4 mr-2" /> Selecionar Arquivo JSON
                </button>
              </div>
            </div>

            {/* Estatísticas */}
            <div className="p-6 bg-primary-50 dark:bg-primary-900/30 rounded-lg">
              <h3 className="font-medium text-primary-700 dark:text-primary-300 mb-4 flex items-center gap-2">
                <BarChart3 className="h-4 w-4" /> Estatísticas dos Dados
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-primary-600 dark:text-primary-400">{transactions.length}</p>
                  <p className="text-sm text-primary-500">Transações</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-primary-600 dark:text-primary-400">{settings.categories.length}</p>
                  <p className="text-sm text-primary-500">Categorias</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-primary-600 dark:text-primary-400">{settings.tags.length}</p>
                  <p className="text-sm text-primary-500">Tags</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-primary-600 dark:text-primary-400">{getUniqueBeneficiaries().length}</p>
                  <p className="text-sm text-primary-500">Beneficiários</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* === NOTIFICAÇÕES === */}
        {activeTab === 'notifications' && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Megaphone className="h-5 w-5 text-primary-500" /> Preferências de Notificação
            </h2>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                    <Target className="h-4 w-4" /> Meta Atingida
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Notificar quando atingir uma meta</p>
                </div>
                <button
                  onClick={() => updateNotificationSettings({ goalReached: !settings.notifications.goalReached })}
                  className={`w-12 h-7 rounded-full transition-colors ${settings.notifications.goalReached ? 'bg-primary-500' : 'bg-gray-300 dark:bg-gray-600'}`}
                >
                  <span className={`block w-5 h-5 bg-white rounded-full transition-transform ${settings.notifications.goalReached ? 'translate-x-6' : 'translate-x-1'}`}></span>
                </button>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                    <Bell className="h-4 w-4" /> Alertas de Lembrete
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Receber lembretes de contribuição</p>
                </div>
                <button
                  onClick={() => updateNotificationSettings({ reminderAlerts: !settings.notifications.reminderAlerts })}
                  className={`w-12 h-7 rounded-full transition-colors ${settings.notifications.reminderAlerts ? 'bg-primary-500' : 'bg-gray-300 dark:bg-gray-600'}`}
                >
                  <span className={`block w-5 h-5 bg-white rounded-full transition-transform ${settings.notifications.reminderAlerts ? 'translate-x-6' : 'translate-x-1'}`}></span>
                </button>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                    <TrendingUp className="h-4 w-4" /> Relatório Semanal
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Resumo semanal das contribuições</p>
                </div>
                <button
                  onClick={() => updateNotificationSettings({ weeklyReport: !settings.notifications.weeklyReport })}
                  className={`w-12 h-7 rounded-full transition-colors ${settings.notifications.weeklyReport ? 'bg-primary-500' : 'bg-gray-300 dark:bg-gray-600'}`}
                >
                  <span className={`block w-5 h-5 bg-white rounded-full transition-transform ${settings.notifications.weeklyReport ? 'translate-x-6' : 'translate-x-1'}`}></span>
                </button>
              </div>
            </div>

            <div className="p-4 bg-yellow-50 dark:bg-yellow-900/30 rounded-lg">
              <p className="text-sm text-yellow-700 dark:text-yellow-300 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" /> As notificações requerem permissão do navegador. Clique em "Permitir" quando solicitado.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Settings
