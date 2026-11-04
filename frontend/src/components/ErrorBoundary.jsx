import { Component } from 'react';
export default class ErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="grid min-h-screen place-items-center bg-bg p-6 text-center text-ink">
        <div><h1 className="text-2xl font-bold">Something broke</h1><p className="mt-1 text-muted">Reload the page to continue.</p>
          <button className="btn-primary mt-4" onClick={() => window.location.reload()}>Reload</button></div>
      </div>
    );
  }
}
