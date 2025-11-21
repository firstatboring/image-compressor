# Image Compressor

Professional FFmpeg-powered image compression tool with a modern web interface.

## Features

- 🎯 Drag & drop or click to upload multiple images
- 🔧 Customizable max dimension, quality, and output format
- 📦 Automatic batch processing with zip download
- 🚀 Supports WebP, AVIF, JPEG, and PNG formats
- 💪 Powered by FFmpeg for maximum quality
- 🎨 Clean, modern UI with dark mode

## Tech Stack

- Next.js 16 (React)
- FFmpeg (via fluent-ffmpeg)
- Tailwind CSS
- Vercel (recommended hosting)

## Local Development

### Prerequisites

1. Node.js 18+ installed
2. FFmpeg installed on your system:
   - **macOS**: `brew install ffmpeg`
   - **Ubuntu/Debian**: `sudo apt install ffmpeg`
   - **Windows**: Download from [ffmpeg.org](https://ffmpeg.org/download.html)

### Setup

1. Install dependencies:
```bash
npm install
```

2. Run development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000)

## Deploy to Vercel (Recommended)

### Why Vercel?
- Free tier with generous limits
- Automatic HTTPS and CDN
- Zero config deployment
- Built-in FFmpeg support
- Perfect for Next.js apps

### Deployment Steps

1. **Create a GitHub repository**
   - Create a new repo on GitHub
   - Push this code to the repo:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin YOUR_GITHUB_REPO_URL
   git push -u origin main
   ```

2. **Deploy to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Sign up/login with GitHub
   - Click "New Project"
   - Import your GitHub repository
   - Click "Deploy" (no configuration needed!)

3. **Done!** 
   - Vercel will give you a URL like `your-app.vercel.app`
   - Every push to main branch auto-deploys

### FFmpeg on Vercel

Vercel includes FFmpeg by default in their serverless functions, so no additional setup is needed! The app will work out of the box.

## Alternative: Deploy to Railway

1. Create account at [railway.app](https://railway.app)
2. Connect GitHub repo
3. Add environment variable if needed
4. Deploy

## Usage

1. Open the web app
2. Drag and drop images or click to browse
3. Set your preferences:
   - **Max Dimension**: Longest side in pixels (e.g., 2000)
   - **Quality**: 1-100 (75 recommended)
   - **Format**: WebP, AVIF, JPEG, or PNG
4. Click "Compress Images"
5. Download the zip file with compressed images

All compressed images have `COMPRESSED_` prefix.

## File Limits

- Max 50 images per batch
- Max 50MB per image
- Recommended: Keep batches under 20 images for best performance

## Format Guide

- **WebP**: Best balance of quality and size, fast processing
- **AVIF**: Best compression, slower processing (newest format)
- **JPEG**: Universal compatibility, good for photos
- **PNG**: Lossless quality, larger files, good for graphics

## Troubleshooting

### FFmpeg not found locally
Make sure FFmpeg is installed:
```bash
ffmpeg -version
```

If not installed, follow the installation instructions above.

### Deployment issues
- Check Vercel build logs for errors
- Ensure all dependencies are in package.json
- Verify FFmpeg is working: it's included by default on Vercel

## License

MIT

## Credits

Built by First @ BORING Amsterdam
