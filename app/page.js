'use client';

import { useState } from 'react';

export default function Home() {
  const [files, setFiles] = useState([]);
  const [maxDimension, setMaxDimension] = useState(2000);
  const [quality, setQuality] = useState(75);
  const [format, setFormat] = useState('webp');
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState('');

  const handleDrop = (e) => {
    e.preventDefault();
    const droppedFiles = Array.from(e.dataTransfer.files).filter(file =>
      file.type.startsWith('image/')
    );
    setFiles(droppedFiles);
  };

  const handleFileInput = (e) => {
    const selectedFiles = Array.from(e.target.files).filter(file =>
      file.type.startsWith('image/')
    );
    setFiles(selectedFiles);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (files.length === 0) return;

    setProcessing(true);
    setProgress('Uploading files...');

    const formData = new FormData();
    files.forEach(file => formData.append('files', file));
    formData.append('maxDimension', maxDimension);
    formData.append('quality', quality);
    formData.append('format', format);

    try {
      setProgress('Processing images...');
      const response = await fetch('/api/compress', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Processing failed');

      setProgress('Downloading...');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'compressed-images.zip';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      setProgress('Done!');
      setTimeout(() => {
        setProgress('');
        setFiles([]);
      }, 2000);
    } catch (error) {
      setProgress('Error: ' + error.message);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 text-white p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold mb-2">Image Compressor</h1>
        <p className="text-slate-400 mb-8">FFmpeg-powered compression tool</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Drop Zone */}
          <div
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            className="border-2 border-dashed border-slate-600 rounded-lg p-12 text-center hover:border-slate-500 transition-colors cursor-pointer"
            onClick={() => document.getElementById('fileInput').click()}
          >
            <input
              id="fileInput"
              type="file"
              multiple
              accept="image/*"
              onChange={handleFileInput}
              className="hidden"
            />
            <svg className="mx-auto h-12 w-12 text-slate-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <p className="text-lg mb-2">
              {files.length > 0 ? `${files.length} files selected` : 'Drop images here or click to browse'}
            </p>
            <p className="text-sm text-slate-400">Supports JPG, PNG, WebP</p>
          </div>

          {/* Settings */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Max Dimension (px)</label>
              <input
                type="number"
                value={maxDimension}
                onChange={(e) => setMaxDimension(Number(e.target.value))}
                className="w-full px-4 py-2 bg-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                min="100"
                max="10000"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Quality (1-100)</label>
              <input
                type="number"
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="w-full px-4 py-2 bg-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                min="1"
                max="100"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Output Format</label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                className="w-full px-4 py-2 bg-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="webp">WebP</option>
                <option value="avif">AVIF</option>
                <option value="jpg">JPEG</option>
                <option value="png">PNG</option>
              </select>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={files.length === 0 || processing}
            className="w-full py-3 px-6 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:cursor-not-allowed rounded-lg font-medium transition-colors"
          >
            {processing ? progress : 'Compress Images'}
          </button>
        </form>

        {/* Info */}
        <div className="mt-8 p-4 bg-slate-800 rounded-lg text-sm text-slate-400">
          <p className="font-medium text-white mb-2">Format Info:</p>
          <ul className="space-y-1">
            <li><strong>WebP:</strong> Great compression, fast processing</li>
            <li><strong>AVIF:</strong> Best compression, slower processing</li>
            <li><strong>JPEG:</strong> Universal compatibility</li>
            <li><strong>PNG:</strong> Lossless quality, larger files</li>
          </ul>
        </div>
      </div>
    </main>
  );
}
