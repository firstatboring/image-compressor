import { NextResponse } from 'next/server';
import formidable from 'formidable';
import ffmpeg from 'fluent-ffmpeg';
import archiver from 'archiver';
import fs from 'fs';
import path from 'path';
import { promisify } from 'util';

const mkdir = promisify(fs.mkdir);
const unlink = promisify(fs.unlink);
const readdir = promisify(fs.readdir);

// Helper to parse form data
async function parseForm(request) {
  const tmpDir = path.join(process.cwd(), 'tmp');
  await mkdir(tmpDir, { recursive: true });

  const form = formidable({
    uploadDir: tmpDir,
    keepExtensions: true,
    maxFiles: 50,
    maxFileSize: 50 * 1024 * 1024, // 50MB per file
  });

  const formData = await request.formData();
  const files = formData.getAll('files');
  const maxDimension = formData.get('maxDimension');
  const quality = formData.get('quality');
  const format = formData.get('format');

  return { files, maxDimension, quality, format, tmpDir };
}

// Process single image with ffmpeg
function processImage(inputPath, outputPath, maxDimension, quality, format) {
  return new Promise((resolve, reject) => {
    let command = ffmpeg(inputPath)
      .videoFilter(`scale='if(gt(iw,ih),${maxDimension},-1)':'if(gt(iw,ih),-1,${maxDimension})'`);

    // Set codec and quality based on format
    switch (format) {
      case 'webp':
        command
          .outputOptions(['-c:v libwebp', `-q:v ${quality}`, '-compression_level 4']);
        break;
      case 'avif':
        command
          .outputOptions(['-c:v libaom-av1', `-crf ${Math.round((100 - quality) * 0.63)}`, '-cpu-used 8']);
        break;
      case 'jpg':
        command
          .outputOptions(['-c:v mjpeg', `-q:v ${Math.round((100 - quality) * 0.31 + 1)}`]);
        break;
      case 'png':
        command
          .outputOptions(['-c:v png', '-compression_level 9']);
        break;
    }

    command
      .output(outputPath)
      .on('end', () => resolve(outputPath))
      .on('error', (err) => reject(err))
      .run();
  });
}

export async function POST(request) {
  const processedFiles = [];
  const tempFiles = [];

  try {
    const { files, maxDimension, quality, format, tmpDir } = await parseForm(request);

    // Create output directory
    const outputDir = path.join(tmpDir, `compressed_${Date.now()}`);
    await mkdir(outputDir, { recursive: true });

    // Process each image
    for (const file of files) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const tempInputPath = path.join(tmpDir, `input_${Date.now()}_${file.name}`);
      fs.writeFileSync(tempInputPath, buffer);
      tempFiles.push(tempInputPath);

      const baseName = path.parse(file.name).name;
      const outputFileName = `COMPRESSED_${baseName}.${format}`;
      const outputPath = path.join(outputDir, outputFileName);

      await processImage(tempInputPath, outputPath, maxDimension, quality, format);
      processedFiles.push(outputPath);
    }

    // Create zip file
    const zipPath = path.join(tmpDir, `compressed_${Date.now()}.zip`);
    const output = fs.createWriteStream(zipPath);
    const archive = archiver('zip', { zlib: { level: 9 } });

    archive.pipe(output);
    
    for (const filePath of processedFiles) {
      archive.file(filePath, { name: path.basename(filePath) });
    }

    await archive.finalize();

    // Wait for zip to finish writing
    await new Promise((resolve) => output.on('close', resolve));

    // Read zip and send response
    const zipBuffer = fs.readFileSync(zipPath);

    // Cleanup
    setTimeout(async () => {
      try {
        for (const file of [...tempFiles, ...processedFiles, zipPath]) {
          await unlink(file).catch(() => {});
        }
        await fs.promises.rm(outputDir, { recursive: true, force: true }).catch(() => {});
      } catch (err) {
        console.error('Cleanup error:', err);
      }
    }, 1000);

    return new NextResponse(zipBuffer, {
      headers: {
        'Content-Type': 'application/zip',
        'Content-Disposition': 'attachment; filename="compressed-images.zip"',
      },
    });
  } catch (error) {
    console.error('Processing error:', error);
    
    // Cleanup on error
    for (const file of [...tempFiles, ...processedFiles]) {
      await unlink(file).catch(() => {});
    }

    return NextResponse.json(
      { error: 'Failed to process images: ' + error.message },
      { status: 500 }
    );
  }
}
