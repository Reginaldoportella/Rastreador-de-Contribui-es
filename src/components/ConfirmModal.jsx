import { useEffect, useRef } from 'react'

function ConfirmModal({ isOpen, title, message, onConfirm, onCancel }) {
  const modalRef = useRef(null)
  const cancelButtonRef = useRef(null)

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onCancel()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onCancel])

  useEffect(() => {
    if (isOpen && cancelButtonRef.current) {
      cancelButtonRef.current.focus()
    }
  }, [isOpen])

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  if (!isOpen) return null

  const handleBackdropClick = (e) => {
    if (e.target === modalRef.current) {
      onCancel()
    }
  }

  return (
    <div 
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-[2000] animate-fade-in"
      ref={modalRef}
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="bg-white dark:bg-gray-800 rounded-xl p-8 max-w-md w-[90%] shadow-2xl animate-slide-in">
        <div className="flex items-center gap-4 mb-6">
          <span className="text-3xl">⚠️</span>
          <h2 id="modal-title" className="text-xl font-semibold text-gray-900 dark:text-white">{title}</h2>
        </div>
        
        <div className="mb-8">
          <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{message}</p>
        </div>
        
        <div className="flex gap-4 justify-end">
          <button 
            ref={cancelButtonRef}
            className="btn btn-secondary"
            onClick={onCancel}
          >
            Cancelar
          </button>
          <button 
            className="btn btn-danger"
            onClick={onConfirm}
          >
            OK
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmModal
