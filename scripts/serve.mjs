import http from 'node:http';
import { createReadStream } from 'node:fs';
import { realpath, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const serveRoot = await realpath(path.join(projectRoot, process.argv.includes('--dist') ? 'dist' : '.'));
const host = process.env.HOST || '127.0.0.1';
const port = Number(process.env.PORT || '4173');
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT must be an integer from 1 to 65535.');

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.woff2': 'font/woff2',
};

function insideRoot(filename) {
  const relative = path.relative(serveRoot, filename);
  return relative === '' || (!relative.startsWith(`..${path.sep}`) && relative !== '..' && !path.isAbsolute(relative));
}

function reply(response, status, message, method = 'GET') {
  response.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' });
  response.end(method === 'HEAD' ? undefined : message);
}

const server = http.createServer(async (request, response) => {
  const method = request.method || 'GET';
  if (!['GET', 'HEAD'].includes(method)) {
    response.setHeader('Allow', 'GET, HEAD');
    reply(response, 405, 'Method not allowed.', method);
    return;
  }
  let pathname;
  try {
    // Decode before path resolution so encoded traversal cannot escape the root.
    pathname = decodeURIComponent((request.url || '/').split('?')[0]);
  } catch {
    reply(response, 400, 'Invalid URL encoding.', method);
    return;
  }
  if (pathname.includes('\0') || pathname.includes('\\') || pathname.split('/').some(segment => segment.startsWith('.'))) {
    reply(response, 403, 'This path is not available.', method);
    return;
  }
  let filename = path.resolve(serveRoot, `.${pathname}`);
  if (!insideRoot(filename)) {
    reply(response, 403, 'This path is not available.', method);
    return;
  }
  try {
    let info = await stat(filename);
    if (info.isDirectory()) {
      filename = path.join(filename, 'index.html');
      info = await stat(filename);
    }
    if (!info.isFile()) {
      reply(response, 404, 'File not found.', method);
      return;
    }
    // Prevent a symlink inside the project from serving a file outside it.
    filename = await realpath(filename);
    if (!insideRoot(filename)) {
      reply(response, 403, 'This path is not available.', method);
      return;
    }
    response.writeHead(200, {
      'Content-Type': mimeTypes[path.extname(filename).toLowerCase()] || 'application/octet-stream',
      'Content-Length': info.size,
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Cache-Control': 'no-store',
    });
    if (method === 'HEAD') response.end();
    else createReadStream(filename).on('error', () => response.destroy()).pipe(response);
  } catch (error) {
    reply(response, error.code === 'ENOENT' || error.code === 'ENOTDIR' ? 404 : 500, error.code === 'ENOENT' || error.code === 'ENOTDIR' ? 'File not found.' : 'Unable to read this file.', method);
  }
});

server.on('error', error => {
  console.error(`OurVoice could not start: ${error.message}`);
  process.exitCode = 1;
});
server.listen(port, host, () => {
  console.log(`OurVoice is available at http://${host}:${port}/`);
  console.log(`Serving ${process.argv.includes('--dist') ? 'the production build' : 'the project'}. Press Ctrl+C to stop.`);
});

