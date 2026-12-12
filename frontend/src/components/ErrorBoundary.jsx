import { Component } from 'react';
import { Link } from 'react-router-dom';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected rendering error occurred.'
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <main id="main-content" className="section">
          <div className="container">
            <div className="error-404-wrap anim-slide-up">
              <div className="error-404-code" aria-hidden="true">
                !
              </div>
              <h1 style={{ fontSize: '1.85rem', marginBottom: 'var(--spacing-sm)' }}>
                Unable to Display Section
              </h1>
              <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--spacing-lg)' }}>
                {this.state.errorMessage}
              </p>
              <div className="cta-btns">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    this.setState({ hasError: false, errorMessage: '' });
                    window.location.assign('/');
                  }}
                >
                  Reload Homepage
                </button>
                <Link
                  to="/books"
                  className="btn btn-secondary"
                  onClick={() => this.setState({ hasError: false, errorMessage: '' })}
                >
                  Browse Catalog
                </Link>
              </div>
            </div>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
