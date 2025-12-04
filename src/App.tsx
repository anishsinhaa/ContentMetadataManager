import { useState } from 'react'
import { useApp } from './contexts/AppContext'
import ManageContent from './pages/ManageContent'
import Configuration from './pages/Configuration'
import styles from './App.module.css'

type MainView = 'manage' | 'config'

function App() {
  const { isLoading, error } = useApp()
  const [currentView, setCurrentView] = useState<MainView>('manage')

  if (isLoading) {
    return (
      <div className={styles.app}>
        <div className={styles.loading}>
          <p>Loading...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className={styles.app}>
        <div className={styles.error}>
          <p>Error: {error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <h1 className={styles.appTitle}>Content Metadata Manager</h1>
        <nav className={styles.nav}>
          <button
            className={`${styles.navButton} ${currentView === 'manage' ? styles.active : ''}`}
            onClick={() => setCurrentView('manage')}
          >
            Manage Content
          </button>
          <button
            className={`${styles.navButton} ${currentView === 'config' ? styles.active : ''}`}
            onClick={() => setCurrentView('config')}
          >
            Configuration
          </button>
        </nav>
      </header>
      <main className={styles.main}>
        {currentView === 'manage' ? <ManageContent /> : <Configuration />}
      </main>
    </div>
  )
}

export default App
