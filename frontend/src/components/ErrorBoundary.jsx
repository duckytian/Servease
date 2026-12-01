import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    // eslint-disable-next-line no-console
    console.error('ErrorBoundary caught:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '2rem', fontFamily: 'sans-serif', color: '#073B23' }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Something went wrong.</h1>
          <p style={{ marginTop: '0.5rem', color: '#6B6B6B' }}>
            An unexpected error occurred while rendering this page.
          </p>
          <pre style={{ marginTop: '1rem', padding: '1rem', background: '#F7F5F0', borderRadius: '0.5rem', overflow: 'auto', fontSize: '0.8125rem', color: '#8A7344' }}>
            {String(this.state.error)}
          </pre>
        </div>
      )
    }
    return this.props.children
  }
}