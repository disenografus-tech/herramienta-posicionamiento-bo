import React, { useRef, useState } from 'react';
import { AlertTriangle, RefreshCw, Sparkles } from 'lucide-react';
import { validateImageFile, generateValidCanvasImage } from '../utils/imageValidation.js';
import { FigmaUploadIcon } from './FigmaIcons.jsx';

export default function ImageUploadField({
  label,
  required = true,
  reqWidth,
  reqHeight,
  valueUrl,
  valueName,
  onChange,
  compact = false,
  bannerPreview = false,
  hideSampleLink = false,
  hideMetaText = false,
  sampleTitle = 'PORTADA',
  sampleSubtitle = '',
  sampleAssetUrl = '',
}) {
  const inputRef = useRef(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleFileSelected = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const result = await validateImageFile(file, reqWidth, reqHeight);
    if (!result.valid) {
      setErrorMsg(result.error);
      // Regla unificada UX: cuando falla no se carga vista previa y se limpia la selección inválida
      onChange({ url: '', name: '', valid: false });
      return;
    }

    setErrorMsg('');
    onChange({
      url: result.dataUrl,
      name: result.fileName,
      valid: true,
    });
  };

  const handleUseSample = () => {
    if (sampleAssetUrl) {
      setErrorMsg('');
      onChange({
        url: sampleAssetUrl,
        name: `${sampleTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${reqWidth}x${reqHeight}.png`,
        valid: true,
      });
      return;
    }
    const dataUrl = generateValidCanvasImage(
      reqWidth,
      reqHeight,
      sampleTitle,
      sampleSubtitle || `${reqWidth}×${reqHeight} px`
    );
    setErrorMsg('');
    onChange({
      url: dataUrl,
      name: `${sampleTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${reqWidth}x${reqHeight}.png`,
      valid: true,
    });
  };

  const triggerPicker = () => {
    inputRef.current?.click();
  };

  return (
    <div className="upload-field-root">
      {label && (
        <label className="field-label">
          <span>{label}</span>
          {required && <span className="req-star">*</span>}
        </label>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="*/*"
        style={{ display: 'none' }}
        onChange={handleFileSelected}
      />

      {valueUrl ? (
        <div className="upload-preview-card">
          <img
            src={valueUrl}
            alt={valueName || 'Vista previa'}
            className={`upload-preview-img ${bannerPreview ? 'banner-preview' : ''}`}
          />
          <div className="upload-preview-meta">
            <strong title={valueName}>{valueName || 'imagen.png'}</strong>
            {!hideMetaText && (
              <span>
                {reqWidth}×{reqHeight} px · Máx. 1 MB
              </span>
            )}
          </div>
          <button type="button" className="btn-replace-img" onClick={triggerPicker}>
            <RefreshCw size={13} />
            Reemplazar
          </button>
        </div>
      ) : (
        <div className="upload-empty-wrap">
          <div
            role="button"
            tabIndex={0}
            className={`upload-dropzone ${compact ? 'compact' : ''} ${errorMsg ? 'has-error' : ''}`}
            onClick={triggerPicker}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') triggerPicker();
            }}
          >
            <FigmaUploadIcon size={24} style={{ color: '#F4028C' }} />
            <div className="upload-title">Subir imagen</div>
            <div className="upload-meta">
              {reqWidth}×{reqHeight} px
              <br />
              Peso máximo: 1 MB
            </div>
          </div>

          {errorMsg && (
            <div className="upload-error-msg" role="alert">
              <span>{errorMsg}</span>
              <AlertTriangle size={14} />
            </div>
          )}

          {!hideSampleLink && (
            <button type="button" className="quick-sample-link" onClick={handleUseSample}>
              <Sparkles size={11} />
              Usar imagen de prueba ({reqWidth}×{reqHeight})
            </button>
          )}
        </div>
      )}
    </div>
  );
}
