const http = require('http');
require('dotenv').config();

const PORT = process.env.PORT;

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Hello from Kubernetes!\n');
});

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
