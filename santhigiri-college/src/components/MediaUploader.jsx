import React, { useEffect, useRef, useState } from 'react';

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getInitials(name) {
  if (!name) return 'SC';
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

export default function MediaUploader({
  value,
  onChange,
  variant = 'square',
  label = 'Upload Media',
  helperText,
  fallbackTitle = 'Santhigiri',
  disabled = false,
}) {
  const inputRef = useRef(null);
  const objectUrlRef = useRef(null);
  const [objectUrl, setObjectUrl] = useState(null);
  const [error, setError] = useState(null);
  const [imgBroken, setImgBroken] = useState(false);

  const isDocument = variant === 'document';
  const accept = isDocument
    ? 'application/pdf,.pdf'
    : 'image/png,image/jpeg,image/webp,image/svg+xml';

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (isDocument) {
      if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
        setError('Only PDF documents (.pdf) are allowed.');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError('Document size exceeds the 5 MB limit.');
        return;
      }
    } else {
      const allowed = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/svg+xml'];
      if (!allowed.includes(file.type)) {
        setError('Allowed image formats: PNG, JPG, WEBP, SVG.');
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        setError('Image size exceeds the 2 MB limit.');
        return;
      }
    }

    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    const nextUrl = URL.createObjectURL(file);
    objectUrlRef.current = nextUrl;
    setObjectUrl(nextUrl);
    setError(null);
    setImgBroken(false);

    onChange?.({
      name: file.name,
      size: file.size,
      type: file.type,
      dataUrl: nextUrl,
    });
  };

  const clearFile = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setObjectUrl(null);
    setError(null);
    onChange?.(null);
  };

  const triggerPicker = () => {
    if (!disabled) inputRef.current?.click();
  };

  const previewUrl =
    objectUrl || (typeof value === 'string' ? value : value?.dataUrl || null);
  const fileMeta = value && typeof value === 'object' ? value : null;
  const hasMedia = Boolean(previewUrl || fileMeta?.name);

  return (
    <div className={`sc-uploader-box ${error ? 'has-error' : ''}`}>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="d-none"
        onChange={handleFileChange}
        disabled={disabled}
      />

      {isDocument ? (
        <div className="d-flex align-items-center justify-content-between gap-2 flex-wrap">
          <div className="d-flex align-items-center gap-2">
            <div
              className="rounded d-flex align-items-center justify-content-center flex-shrink-0"
              style={{
                width: 44,
                height: 44,
                background: hasMedia ? '#FEE2E2' : '#E2E8F0',
                color: hasMedia ? '#DC2626' : '#64748B',
                fontSize: 20,
              }}
            >
              <i className="bi bi-file-earmark-pdf" />
            </div>
            <div>
              <div className="fw-medium" style={{ fontSize: 13 }}>
                {fileMeta?.name || 'No PDF brochure attached'}
              </div>
              <div className="text-secondary tabular-nums" style={{ fontSize: 12 }}>
                {fileMeta?.size
                  ? `PDF Document · ${formatBytes(fileMeta.size)}`
                  : helperText || 'PDF only, max 5 MB'}
              </div>
            </div>
          </div>

          <div className="d-flex gap-2">
            {hasMedia && previewUrl && (
              <a
                className="btn btn-sm btn-outline-secondary"
                href={previewUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open PDF
              </a>
            )}
            <button
              type="button"
              className="btn btn-sm btn-outline-primary"
              onClick={triggerPicker}
              disabled={disabled}
            >
              <i className={`bi ${hasMedia ? 'bi-arrow-repeat' : 'bi-upload'} me-1`} />
              {hasMedia ? 'Replace' : 'Upload PDF'}
            </button>
            {hasMedia && (
              <button
                type="button"
                className="btn btn-sm btn-outline-danger"
                onClick={clearFile}
                disabled={disabled}
              >
                <i className="bi bi-trash me-1" />
                Remove
              </button>
            )}
          </div>
        </div>
      ) : variant === 'institution-logo' ? (
        <div className="d-flex flex-column gap-3">
          <div className="d-flex align-items-center justify-content-between gap-2 flex-wrap">
            <div className="d-flex align-items-center gap-2">
              <div
                className="rounded border bg-white d-flex align-items-center justify-content-center overflow-hidden flex-shrink-0"
                style={{ width: 56, height: 56 }}
              >
                {previewUrl && !imgBroken ? (
                  <img
                    src={previewUrl}
                    alt={label}
                    onError={() => setImgBroken(true)}
                    style={{ width: '100%', height: '100%', objectFit: 'contain', padding: 4 }}
                  />
                ) : (
                  <i className="bi bi-bank text-secondary fs-5" />
                )}
              </div>
              <div>
                <div className="fw-medium" style={{ fontSize: 13 }}>
                  {fileMeta?.name || 'No logo uploaded'}
                </div>
                <div className="text-secondary tabular-nums" style={{ fontSize: 12 }}>
                  {fileMeta?.size
                    ? formatBytes(fileMeta.size)
                    : helperText || 'PNG, JPG, WEBP, SVG · Max 2 MB'}
                </div>
              </div>
            </div>

            <div className="d-flex gap-2">
              <button
                type="button"
                className="btn btn-sm btn-outline-primary"
                onClick={triggerPicker}
                disabled={disabled}
              >
                <i className={`bi ${hasMedia ? 'bi-arrow-repeat' : 'bi-upload'} me-1`} />
                {hasMedia ? 'Replace' : 'Upload Logo'}
              </button>
              {hasMedia && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger"
                  onClick={clearFile}
                  disabled={disabled}
                >
                  <i className="bi bi-trash me-1" />
                  Remove
                </button>
              )}
            </div>
          </div>

          <div>
            <div className="text-secondary mb-1" style={{ fontSize: 11 }}>
              Compact Header-Branding Preview
            </div>
            <div className="sc-header-brand-preview">
              <div
                className="rounded d-flex align-items-center justify-content-center overflow-hidden flex-shrink-0"
                style={{ width: 30, height: 30, background: '#1E293B' }}
              >
                {previewUrl && !imgBroken ? (
                  <img
                    src={previewUrl}
                    alt="Header brand"
                    onError={() => setImgBroken(true)}
                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                  />
                ) : (
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#60A5FA' }}>
                    {getInitials(fallbackTitle)}
                  </span>
                )}
              </div>
              <div style={{ lineHeight: 1.2 }}>
                <div className="fw-semibold" style={{ fontSize: 13, color: '#F8FAFC' }}>
                  {fallbackTitle || 'Santhigiri College'}
                </div>
                <div style={{ fontSize: 11, color: '#94A3B8' }}>Digital Campus Platform</div>
              </div>
              <span className="badge badge-soft-primary ms-auto" style={{ fontSize: 10 }}>
                Live Brand
              </span>
            </div>
          </div>
        </div>
      ) : variant === 'banner' ? (
        <div className="d-flex flex-column gap-2">
          <div
            className="rounded border bg-white d-flex align-items-center justify-content-center overflow-hidden"
            style={{ width: '100%', height: 128 }}
          >
            {previewUrl && !imgBroken ? (
              <img
                src={previewUrl}
                alt={label}
                onError={() => setImgBroken(true)}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <div className="text-center text-secondary">
                <i className="bi bi-image fs-3 d-block mb-1" />
                <span style={{ fontSize: 12 }}>
                  Programme banner / card preview (16:9 recommended)
                </span>
              </div>
            )}
          </div>
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
            <span className="text-secondary tabular-nums" style={{ fontSize: 12 }}>
              {fileMeta?.name
                ? `${fileMeta.name} (${formatBytes(fileMeta.size)})`
                : helperText || 'PNG, JPG, WEBP · Max 2 MB'}
            </span>
            <div className="d-flex gap-2">
              <button
                type="button"
                className="btn btn-sm btn-outline-primary"
                onClick={triggerPicker}
                disabled={disabled}
              >
                <i className={`bi ${hasMedia ? 'bi-arrow-repeat' : 'bi-upload'} me-1`} />
                {hasMedia ? 'Replace' : 'Upload Image'}
              </button>
              {hasMedia && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger"
                  onClick={clearFile}
                  disabled={disabled}
                >
                  <i className="bi bi-trash me-1" />
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="d-flex align-items-center justify-content-between gap-2 flex-wrap">
          <div className="d-flex align-items-center gap-2">
            <div
              className="rounded border d-flex align-items-center justify-content-center overflow-hidden fw-bold flex-shrink-0"
              style={{
                width: 56,
                height: 56,
                background: previewUrl && !imgBroken ? '#FFFFFF' : '#EFF6FF',
                color: '#2563EB',
                fontSize: 18,
              }}
            >
              {previewUrl && !imgBroken ? (
                <img
                  src={previewUrl}
                  alt={label}
                  onError={() => setImgBroken(true)}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                getInitials(fallbackTitle)
              )}
            </div>
            <div>
              <div className="fw-medium" style={{ fontSize: 13 }}>
                {fileMeta?.name || 'Square department logo'}
              </div>
              <div className="text-secondary tabular-nums" style={{ fontSize: 12 }}>
                {fileMeta?.size
                  ? formatBytes(fileMeta.size)
                  : helperText || 'PNG, JPG, WEBP, SVG · Max 2 MB'}
              </div>
            </div>
          </div>
          <div className="d-flex gap-2">
            <button
              type="button"
              className="btn btn-sm btn-outline-primary"
              onClick={triggerPicker}
              disabled={disabled}
            >
              <i className={`bi ${hasMedia ? 'bi-arrow-repeat' : 'bi-upload'} me-1`} />
              {hasMedia ? 'Replace' : 'Upload Logo'}
            </button>
            {hasMedia && (
              <button
                type="button"
                className="btn btn-sm btn-outline-danger"
                onClick={clearFile}
                disabled={disabled}
              >
                <i className="bi bi-trash me-1" />
                Remove
              </button>
            )}
          </div>
        </div>
      )}

      {error && (
        <div className="alert alert-danger d-flex align-items-center justify-content-between py-2 px-3 mt-2 mb-0 small">
          <span>
            <i className="bi bi-exclamation-triangle-fill me-2" />
            {error}
          </span>
          <button
            type="button"
            className="btn-close"
            style={{ fontSize: 10 }}
            aria-label="Close"
            onClick={() => setError(null)}
          />
        </div>
      )}
    </div>
  );
}
