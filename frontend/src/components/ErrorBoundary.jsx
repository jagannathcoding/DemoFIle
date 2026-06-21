import React from "react";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error("SkyVault UI error:", error);
  }

  handleReset = () => {
    localStorage.removeItem("user");
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center px-4">
          <div className="max-w-lg rounded-[2rem] border border-ink/10 bg-white p-8 text-center shadow-glow">
            <h1 className="font-display text-3xl text-ink">This page hit a browser-side issue.</h1>
            <p className="mt-3 text-sm text-ink/70">
              Edge may be holding stale local data or an older cached state. Reloading usually fixes it.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="rounded-full bg-ink px-5 py-3 text-sm font-semibold text-sand hover:bg-lagoon"
              >
                Reload
              </button>
              <button
                type="button"
                onClick={this.handleReset}
                className="rounded-full border border-ink/15 px-5 py-3 text-sm font-semibold text-ink hover:border-ember hover:text-ember"
              >
                Reset cached user state
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
