import { useState } from 'react';
import Auth from './components/Auth';
import Chat from './components/Chat';
import YouTubeChannelDownload from './components/YouTubeChannelDownload';
import './App.css';

function App() {
  const [user, setUser] = useState(() => localStorage.getItem('chatapp_user'));
  const [activeTab, setActiveTab] = useState('chat');

  const handleLogin = (username) => {
    localStorage.setItem('chatapp_user', username);
    setUser(username);
  };

  const handleLogout = () => {
    localStorage.removeItem('chatapp_user');
    setUser(null);
  };

  if (user) {
    return (
      <div className="app-with-tabs">
        <div className="app-tab-bar">
          <button
            className={`app-tab ${activeTab === 'chat' ? 'active' : ''}`}
            onClick={() => setActiveTab('chat')}
          >
            Chat
          </button>
          <button
            className={`app-tab ${activeTab === 'yt-download' ? 'active' : ''}`}
            onClick={() => setActiveTab('yt-download')}
          >
            YouTube Channel Download
          </button>
        </div>
        <div className="app-tab-content">
          {activeTab === 'chat' ? (
            <Chat username={user} onLogout={handleLogout} />
          ) : (
            <YouTubeChannelDownload />
          )}
        </div>
      </div>
    );
  }
  return <Auth onLogin={handleLogin} />;
}

export default App;
