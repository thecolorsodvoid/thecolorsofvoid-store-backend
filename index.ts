import { Hono } from 'hono';
import { cors } from 'hono/cors';

const app = new Hono();

// Environment variables
const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || 'YOUR_BOT_TOKEN';
const CHAT_ID = process.env.TELEGRAM_CHAT_ID || 'YOUR_CHANNEL_ID';

// In-memory storage for file metadata
const fileMetadata: Array<{
  id: string;
  name: string;
  size: number;
  fileId: string;
  uploadedAt: string;
}> = [];

app.use('/*', cors());

// Upload endpoint
app.post('/api/upload', async (c) => {
  try {
    const formData = await c.req.formData();
    const files = formData.getAll('files');

    for (const file of files) {
      if (!(file instanceof File)) continue;
      
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      
      // Create form data for Telegram
      const telegramFormData = new FormData();
      telegramFormData.append('chat_id', CHAT_ID);
      telegramFormData.append('document', new Blob([buffer]), file.name);

      // Upload to Telegram
      const response = await fetch(
        `https://api.telegram.org/bot${BOT_TOKEN}/sendDocument`,
        {
          method: 'POST',
          body: telegramFormData,
        }
      );

      const result = await response.json() as any;

      if (result.ok) {
        // Store metadata
        fileMetadata.push({
          id: crypto.randomUUID(),
          name: file.name,
          size: file.size,
          fileId: result.result.document.file_id,
          uploadedAt: new Date().toISOString(),
        });
      } else {
        console.error('Telegram upload failed:', result);
      }
    }

    return c.json({ success: true });
  } catch (error) {
    console.error('Upload error:', error);
    return c.json({ error: 'Upload failed' }, 500);
  }
});

// Get all files
app.get('/api/files', (c) => {
  return c.json({ files: fileMetadata });
});

// Download file
app.get('/api/download/:fileId', async (c) => {
  try {
    const fileId = c.req.param('fileId');

    // Get file info from Telegram
    const fileInfoResponse = await fetch(
      `https://api.telegram.org/bot${BOT_TOKEN}/getFile?file_id=${fileId}`
    );
    const fileInfo = await fileInfoResponse.json() as any;

    if (!fileInfo.ok) {
      return c.json({ error: 'File not found' }, 404);
    }

    // Download file from Telegram
    const filePath = fileInfo.result.file_path;
    const fileUrl = `https://api.telegram.org/file/bot${BOT_TOKEN}/${filePath}`;
    
    const fileResponse = await fetch(fileUrl);
    const fileBuffer = await fileResponse.arrayBuffer();

    // Find original filename
    const metadata = fileMetadata.find(f => f.fileId === fileId);
    const filename = metadata?.name || 'download';

    return new Response(fileBuffer, {
      headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error('Download error:', error);
    return c.json({ error: 'Download failed' }, 500);
  }
});

export default {
  port: 3000,
  fetch: app.fetch,
};
