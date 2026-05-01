import { Component } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-4" style={{ background: '#050810' }}>
          <div className="max-w-md w-full p-8 rounded-2xl text-center" style={{ background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.2)' }}>
            <div className="w-16 h-16 mx-auto mb-6 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(248,113,113,0.15)' }}>
              <AlertTriangle size={32} style={{ color: '#f87171' }} />
            </div>
            <h2 className="text-xl font-bold mb-3" style={{ color: '#f87171' }}>System Malfunction</h2>
            <p className="text-sm mb-6" style={{ color: '#a8b0c0' }}>
              An unexpected error occurred. Your progress has been saved.
            </p>
            <button
              onClick={this.handleRetry}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all"
              style={{ background: 'rgba(90,173,255,0.15)', color: '#5aadff', border: '1px solid rgba(90,173,255,0.3)' }}
            >
              <RefreshCw size={16} />
              Retry
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
