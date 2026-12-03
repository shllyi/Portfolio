import { useEffect } from 'react'
import { createPortal } from 'react-dom'

type PdfModalProps = {
  src: string
  title: string
  filename?: string
  onClose: () => void
}

export default function PdfModal({ src, title, filename = 'document.pdf', onClose }: PdfModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopImmediatePropagation()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onClose])

  return createPortal(
    <div
      className="lb pdf-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div className="lb-box pdf-modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="pdf-modal-top">
          <span className="pdf-modal-title">
            <i aria-hidden="true">📄</i> {title}
          </span>
          <div className="pdf-modal-actions">
            <a className="act alt" href={src} target="_blank" rel="noopener noreferrer">
              Open in tab ↗
            </a>
            <a className="act" href={src} download={filename}>
              Download PDF
            </a>
            <button
              type="button"
              className="artwork-viewer-close"
              autoFocus
              aria-label="Close PDF viewer"
              onClick={onClose}
            >
              ×
            </button>
          </div>
        </div>
        <div className="pdf-modal-frame-wrap">
          <iframe className="pdf-modal-frame" src={`${src}#view=FitH`} title={title} />
        </div>
      </div>
    </div>,
    document.body,
  )
}
