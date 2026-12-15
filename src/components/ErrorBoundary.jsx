import { Component } from 'react';
import { AlertTriangle } from 'lucide-react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { err: null };
  }
  static getDerivedStateFromError(err) { return { err }; }
  componentDidCatch(err) { console.error(err); }
  render() {
    if (!this.state.err) return this.props.children;
    const msg = String((this.state.err && this.state.err.message) || this.state.err);
    return (
      <div style={{ padding: 16 }}>
        <div className="card alert" role="alert" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="row"><AlertTriangle size={22} className="red" /><h3>Something went wrong</h3></div>
          <p className="muted small">{msg}</p>
          <p className="muted small">Your progress is saved. Try again or reload the app.</p>
          <div className="row wrapf">
            <button type="button" className="btn btn-primary" onClick={() => this.setState({ err: null })}>Try again</button>
            <button type="button" className="btn" onClick={() => location.reload()}>Reload</button>
          </div>
        </div>
      </div>
    );
  }
}
