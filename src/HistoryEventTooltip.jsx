import { translate } from './interface-language.js';
import { useEffect, useId, useRef, useState } from 'react';
import { Info, X } from 'lucide-react';
import HistoryBackground from './HistoryBackground.jsx';

export default function HistoryEventTooltip({ label, entryId, language }) {
  const id = useId();
  const trigger = useRef();
  const dialog = useRef();
  const [visible, setVisible] = useState(false);
  function close() {
    setVisible(false);
  }
  useEffect(() => {
    if (!visible) return;
    const element = dialog.current;
    element.showModal();
    return () => {
      element.close();
      trigger.current?.focus();
    };
  }, [visible]);
  return (
    <div className="history-event-help">
      <button
        ref={trigger}
        type="button"
        className="btn btn-outline-secondary icon-btn"
        aria-label={label}
        aria-expanded={visible}
        aria-controls={id}
        aria-haspopup="dialog"
        onClick={() => setVisible(true)}
      >
        <Info size={18} aria-hidden="true" />
      </button>
      {visible && (
        <dialog
          ref={dialog}
          id={id}
          className="rule-dialog history-help-dialog"
          lang={language}
          aria-labelledby={`${id}-title`}
          onCancel={close}
          onClick={(event) => {
            if (event.target === dialog.current) close();
          }}
        >
          <div className="d-flex justify-content-between align-items-start gap-3">
            <h2 id={`${id}-title`}>{label}</h2>
            <button
              type="button"
              className="btn btn-outline-secondary icon-btn"
              aria-label={translate(language !== 'uk' ? 'Zamknij kontekst' : 'Закрити контекст')}
              onClick={close}
            >
              <X size={18} />
            </button>
          </div>
          <HistoryBackground key={entryId} entryId={entryId} expanded />
        </dialog>
      )}
    </div>
  );
}
