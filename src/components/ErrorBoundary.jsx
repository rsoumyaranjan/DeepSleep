import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an exception:", error, errorInfo);
  }

  handleReset = () => {
    if (confirm("Resetting all local data will clear any corrupted sleep sessions or chat logs. Do you want to proceed?")) {
      localStorage.clear();
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#04050d',
          color: '#f0f3ff',
          padding: '24px',
          fontFamily: 'sans-serif',
          textAlign: 'center'
        }}>
          <h1 style={{ color: '#ef4444', fontSize: '24px', marginBottom: '12px' }}>Oops! DeepSleep ran into an issue</h1>
          <p style={{ color: '#8d95b8', fontSize: '14px', maxWidth: '400px', marginBottom: '16px', lineHeight: '1.5' }}>
            A rendering error occurred during initialization. This is typically caused by corrupted local storage logs or session data.
          </p>
          {this.state.error && (
            <div style={{
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              color: '#fca5a5',
              padding: '12px',
              borderRadius: '8px',
              fontSize: '11px',
              fontFamily: 'monospace',
              textAlign: 'left',
              maxWidth: '90%',
              overflow: 'auto',
              marginBottom: '24px',
              whiteSpace: 'pre-wrap'
            }}>
              <strong>Error:</strong> {this.state.error.toString()}
              {this.state.error.stack && (
                <div style={{ marginTop: '6px', opacity: 0.8, maxHeight: '150px', overflowY: 'auto' }}>
                  {this.state.error.stack}
                </div>
              )}
            </div>
          )}
          <div style={{ display: 'flex', gap: '12px' }}>
            <button 
              onClick={() => window.location.reload()}
              style={{
                background: '#8a2be2',
                border: 'none',
                color: '#fff',
                padding: '12px 20px',
                borderRadius: '12px',
                fontWeight: 'bold',
                cursor: 'pointer'
              }}
            >
              Retry Launch
            </button>
            <button 
              onClick={this.handleReset}
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                color: '#ef4444',
                padding: '12px 20px',
                borderRadius: '12px',
                fontWeight: 'bold',
                cursor: 'pointer'
              }}
            >
              Reset Local Storage
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
