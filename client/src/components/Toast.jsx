import { useEffect } from 'react'

export default function Toast({ message, type = 'success', onClose, ms = 2800 }) {
  useEffect(() => {
    const t = setTimeout(() => onClose?.(), ms)
    return () => clearTimeout(t)
  }, [ms, onClose])

  return (
    <div className={`toast ${type}`}>
      <span>{message}</span>
      <button className="toast-close" onClick={onClose} aria-label="Close">×</button>
    </div>
  )
}
