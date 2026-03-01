import { useState } from 'react';
import './YouTubeChannelDownload.css';

const MOCK_VIDEOS = [
  {
    title: 'How to Build a React App in 10 Minutes',
    view_count: 125000,
    likes: 4200,
    comments: 380,
    published_at: '2024-02-15',
  },
  {
    title: 'Advanced JavaScript Tips and Tricks',
    view_count: 89000,
    likes: 3100,
    comments: 210,
    published_at: '2024-02-20',
  },
];

export default function YouTubeChannelDownload() {
  const [url, setUrl] = useState('');
  const [maxVideos, setMaxVideos] = useState(10);
  const [loading, setLoading] = useState(false);

  const handleDownload = () => {
    setLoading(true);
    setTimeout(() => {
      const payload = { videos: MOCK_VIDEOS };
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json',
      });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'youtube_channel_data.json';
      a.click();
      URL.revokeObjectURL(a.href);
      setLoading(false);
    }, 2000);
  };

  return (
    <div className="yt-download-page">
      <header className="yt-download-header">
        <h1 className="yt-download-title">YouTube Channel Download</h1>
      </header>
      <div className="yt-download-content">
        <div className="yt-download-card">
          <label className="yt-download-label">Channel URL</label>
          <input
            type="url"
            className="yt-download-input"
            placeholder="https://youtube.com/@channel"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={loading}
          />
          <label className="yt-download-label">Max Videos</label>
          <input
            type="number"
            className="yt-download-input"
            min={1}
            max={100}
            value={maxVideos}
            onChange={(e) => setMaxVideos(Number(e.target.value) || 10)}
            disabled={loading}
          />
          <button
            className="yt-download-btn"
            onClick={handleDownload}
            disabled={loading}
          >
            {loading ? 'Downloading…' : 'Download Channel Data'}
          </button>
          {loading && (
            <div className="yt-download-loading">Loading for 2 seconds…</div>
          )}
        </div>
      </div>
    </div>
  );
}
