import { useState } from 'react';
import { X, ImagePlus, Sparkles, MapPin } from 'lucide-react';
import { CAMPUS_LOCATIONS } from '../data/campusData';
import { createSceneSvg } from '../utils/artwork';

const FILTERS = [
  { id: 'none', label: 'Original', css: '' },
  { id: 'warm', label: 'Warm Fest', css: 'saturate(1.28) sepia(0.18) contrast(1.05)' },
  { id: 'cool', label: 'AB-7 Tech', css: 'contrast(1.12) hue-rotate(-10deg) saturate(1.1)' },
  { id: 'noir', label: 'Noir', css: 'grayscale(1) contrast(1.15)' },
  { id: 'vivid', label: 'Vivid', css: 'saturate(1.45) brightness(1.03)' },
];

const POSTER_THEMES = [
  { label: 'Campus Sunset', c1: '#ea580c', c2: '#db2777', c3: '#1e1b4b', motif: 'campus' },
  { label: 'AB-7 Code Night', c1: '#0f172a', c2: '#1d4ed8', c3: '#06b6d4', motif: 'code' },
  { label: 'Spandan Stage', c1: '#be185d', c2: '#7e22ce', c3: '#312e81', motif: 'stage' },
  { label: 'KC Sports Vibe', c1: '#065f46', c2: '#16a34a', c3: '#0f172a', motif: 'sports' },
];

export default function CreateModal({
  initialKind = 'post',
  currentUser,
  onClose,
  onCreatePost,
  onCreateStory,
}) {
  const [kind, setKind] = useState(initialKind); // 'post' | 'story'
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState(CAMPUS_LOCATIONS[0]);
  const [uploadedDataUrl, setUploadedDataUrl] = useState('');
  const [posterIdx, setPosterIdx] = useState(0);
  const [posterTitle, setPosterTitle] = useState('Campus Moment at GLA');
  const [filterId, setFilterId] = useState('none');

  const selectedFilter = FILTERS.find((f) => f.id === filterId) || FILTERS[0];
  const theme = POSTER_THEMES[posterIdx];

  const generatedPoster = createSceneSvg({
    title: posterTitle.trim() || 'GLA Campus Life',
    subtitle: `${location} • @${currentUser.username}`,
    tag: kind === 'story' ? 'CAMPUS STORY' : 'GLACONNECT',
    c1: theme.c1,
    c2: theme.c2,
    c3: theme.c3,
    motif: theme.motif,
    aspect: kind === 'story' ? 'portrait' : 'square',
  });

  const previewSrc = uploadedDataUrl || generatedPoster;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (kind === 'story') {
      onCreateStory({
        image: previewSrc,
        caption: caption.trim() || `Live from ${location}`,
      });
    } else {
      onCreatePost({
        image: previewSrc,
        caption: caption.trim() || `Campus vibes at ${location} #GLAUniversity`,
        location,
        filterStyle: selectedFilter.css,
      });
    }
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className={`hub-tab ${kind === 'post' ? 'active' : ''}`}
              onClick={() => setKind('post')}
            >
              New Post
            </button>
            <button
              type="button"
              className={`hub-tab ${kind === 'story' ? 'active' : ''}`}
              onClick={() => setKind('story')}
            >
              New Story
            </button>
          </div>
          <button type="button" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            gap: 18,
            padding: 18,
          }}
        >
          {/* Preview Column */}
          <div>
            <div
              style={{
                borderRadius: 12,
                overflow: 'hidden',
                border: '1px solid var(--border)',
                background: '#000',
                aspectRatio: kind === 'story' ? '9 / 14' : '1 / 1',
                maxHeight: 420,
                margin: '0 auto',
              }}
            >
              <img
                src={previewSrc}
                alt="Preview"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  filter: selectedFilter.css || undefined,
                }}
              />
            </div>

            {kind === 'post' && (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
                {FILTERS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    className={`hub-tab ${filterId === f.id ? 'active' : ''}`}
                    style={{ padding: '5px 10px', fontSize: 12 }}
                    onClick={() => setFilterId(f.id)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Controls Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <label
              className="btn-secondary"
              style={{ cursor: 'pointer', justifyContent: 'center' }}
            >
              <ImagePlus size={16} />
              Upload Photo from Device
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
            </label>

            {uploadedDataUrl ? (
              <button
                type="button"
                className="text-btn-blue"
                style={{ textAlign: 'left' }}
                onClick={() => setUploadedDataUrl('')}
              >
                Use custom campus poster card instead
              </button>
            ) : (
              <div
                style={{
                  padding: 12,
                  borderRadius: 10,
                  border: '1px solid var(--border)',
                  background: 'var(--bg)',
                }}
              >
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    marginBottom: 8,
                  }}
                >
                  <Sparkles size={14} color="#0095f6" />
                  Quick Campus Poster Card
                </div>
                <input
                  className="input-field"
                  type="text"
                  placeholder="Card headline..."
                  value={posterTitle}
                  onChange={(e) => setPosterTitle(e.target.value)}
                  style={{ marginBottom: 8 }}
                />
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {POSTER_THEMES.map((t, i) => (
                    <button
                      key={t.label}
                      type="button"
                      className={`hub-tab ${posterIdx === i ? 'active' : ''}`}
                      style={{ padding: '4px 10px', fontSize: 11 }}
                      onClick={() => setPosterIdx(i)}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: 'var(--text-secondary)',
                  marginBottom: 5,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                }}
              >
                <MapPin size={13} /> GLA Campus Location
              </div>
              <select
                className="input-field"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              >
                {CAMPUS_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: 'var(--text-secondary)',
                  marginBottom: 5,
                }}
              >
                Caption
              </div>
              <textarea
                className="input-field"
                rows={4}
                placeholder="Write a caption, tag @clubs or #Spandan2026..."
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="btn-primary"
              style={{ marginTop: 'auto', padding: '11px 16px' }}
            >
              Share {kind === 'story' ? 'to Campus Story' : 'to GlaConnect Feed'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
