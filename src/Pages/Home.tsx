import { Link } from 'react-router-dom';
import { useAuth } from '../supabase/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Home() {

  const { session, signOut } = useAuth()

  async function handleLogout() {
    try {
      await signOut()
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }

  const navigate = useNavigate();

  return (
    <main className="home">
    {/* Toolbar Header */}
    <header className="toolbar">
      <h1>Translation Tool</h1>
      {session ? (
        <button className="toolbar-btn" onClick={handleLogout}>
          Logout
        </button>
      ) : (
        <button className="toolbar-btn" onClick={() => navigate('/login-page')}>
          Login
        </button>

      )}
    </header>

    {/* Split-screen options */}
    <div className="tool-options">
       <Link to="/scene-editor">
        <h2>Scene Editor</h2>
        <p>Edit dialogue translations by scene.</p>
      </Link>

      <Link to="/repeating-editor">
        <h2>Repeated Dialogue Editor</h2>
         <p>Edit repeatedly occurring dialogue.</p>
      </Link>
    </div>
  </main>
  );
}

