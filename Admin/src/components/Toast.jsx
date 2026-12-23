import { useToast } from '../context/useToast';

const icons = { success: '✅', error: '❌', info: 'ℹ️' };

export default function Toast() {
  const { toasts } = useToast();
  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast ${t.type}`}>
          <span className="toast-icon">{icons[t.type]}</span>
          <div>
            <div className="toast-title">{t.title}</div>
            {t.message && <div className="toast-message">{t.message}</div>}
          </div>
        </div>
      ))}
    </div>
  );
}
