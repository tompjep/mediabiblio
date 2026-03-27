import { useState, useEffect } from 'react';
import { getPhotoBlobUrl } from '../utils/db';

export default function AlbumCover({ coverPhotoId }) {
  const [url, setUrl] = useState(null);

  useEffect(() => {
    if (!coverPhotoId) { setUrl(null); return; }
    let objectUrl;
    getPhotoBlobUrl(coverPhotoId).then(u => {
      objectUrl = u;
      setUrl(u);
    });
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [coverPhotoId]);

  if (!url) {
    return (
      <div className="album-cover-placeholder">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
      </div>
    );
  }

  return <img src={url} alt="Album cover" className="album-cover-img" />;
}
