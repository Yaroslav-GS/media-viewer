import { useEffect, useLayoutEffect } from 'react';
import useViewerGestures from './useViewerGestures.js';

export default function Viewer({ item, onNavigate, onClose, onDelete }) {
  const {
    viewerRef,
    imageRef,
    scale,
    zoom,
    resetZoom,
    onWheel,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onContentClick,
    onImageClick
  } = useViewerGestures({ item, onNavigate, onClose });

  useLayoutEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.body.classList.add('viewer-open');

    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.classList.remove('viewer-open');
    };
  }, []);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowLeft') onNavigate(-1);
      if (event.key === 'ArrowRight') onNavigate(1);
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, onNavigate]);

  function onBackdropClick(event) {
    if (event.target === event.currentTarget) onClose();
  }

  return (
    <div ref={viewerRef} className={`viewer ${scale > 1 ? 'viewer-image-zoomed' : ''}`} onClick={onBackdropClick} onWheel={onWheel}>
      <div className="viewer-topbar">
        <div className="viewer-name">{item.name}</div>
        <div className="viewer-actions">
          {item.type === 'image' && (
            <>
              <button className="viewer-zoom-action" onClick={() => zoom(-0.25)} aria-label="Уменьшить"><span className="button-glyph" aria-hidden="true">−</span></button>
              <button className="viewer-zoom-action" onClick={resetZoom}>100%</button>
              <button className="viewer-zoom-action" onClick={() => zoom(0.25)} aria-label="Увеличить"><span className="button-glyph" aria-hidden="true">+</span></button>
            </>
          )}
          <button className="danger-action" onClick={() => onDelete(item)} aria-label="Удалить файл">Удалить</button>
          <button onClick={onClose} aria-label="Закрыть"><span className="button-glyph" aria-hidden="true">×</span></button>
        </div>
      </div>

      <button className="viewer-click-zone viewer-click-zone-left" onClick={() => onNavigate(-1)} aria-label="Предыдущий файл">
        <span className="viewer-arrow" aria-hidden="true">‹</span>
      </button>
      <button className="viewer-click-zone viewer-click-zone-right" onClick={() => onNavigate(1)} aria-label="Следующий файл">
        <span className="viewer-arrow" aria-hidden="true">›</span>
      </button>

      <div
        className="viewer-content"
        onClick={onContentClick}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        {item.type === 'image' ? (
          <img
            ref={imageRef}
            src={item.url}
            alt={item.name}
            draggable={false}
            onClick={onImageClick}
            className={scale > 1 ? 'zoomed' : ''}
          />
        ) : (
          <video src={item.url} controls autoPlay playsInline />
        )}
      </div>
    </div>
  );
}
