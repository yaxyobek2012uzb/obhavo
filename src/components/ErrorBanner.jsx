import { AlertCircle, RefreshCw, X } from 'lucide-react';

export default function ErrorBanner({ message, onRetry, onDismiss }) {
  return (
    <div className="error-banner" role="alert">
      <span className="error-icon"><AlertCircle size={19} /></span>
      <div className="error-copy"><strong>Couldn't update your weather</strong><span>{message}</span></div>
      <button className="error-retry" onClick={onRetry}><RefreshCw size={14} /> Retry</button>
      <button className="error-dismiss" onClick={onDismiss} aria-label="Dismiss error"><X size={17} /></button>
    </div>
  );
}
