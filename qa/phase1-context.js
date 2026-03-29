import { promises as fs } from 'fs';
import path from 'path';

const root = path.resolve(process.cwd(), '..');
const serverDir = path.join(root, 'lacantinacode', 'canteen-system', 'server');
const clientDir = path.join(root, 'lacantinacode', 'canteen-system', 'client');
const outputPath = path.join(process.cwd(), 'context.json');

async function readFileSafe(filePath) {
  try { return await fs.readFile(filePath, 'utf8'); } catch { return ''; }
}

async function listFiles(dir, ext) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const results = [];
  for (const entry of entries) {
    const res = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...await listFiles(res, ext));
    else if (!ext || res.endsWith(ext)) results.push(res);
  }
  return results;
}

function parseRouterLines(content) {
  const regex = /router\.(get|post|put|delete|patch)\(['"`]([^'"`]+)['"`]/g;
  const items = [];
  let match;
  while ((match = regex.exec(content))) {
    items.push({ method: match[1].toUpperCase(), path: match[2] });
  }
  return items;
}

function parseModelSchema(content) {
  const modelNameMatch = content.match(/module\.exports\s*=\s*mongoose\.model\(['"`]([^'"`]+)['"`]/);
  const name = modelNameMatch ? modelNameMatch[1] : null;
  const schemaMatch = content.match(/new\s+mongoose\.Schema\((\{[\s\S]*?\})\s*,\s*\{/);
  const schemaText = schemaMatch ? schemaMatch[1] : null;
  const fields = [];
  if (schemaText) {
    const fieldRegex = /([a-zA-Z0-9_]+)\s*:\s*\{([\s\S]*?)\}/g;
    let fieldMatch;
    while ((fieldMatch = fieldRegex.exec(schemaText))) {
      const fieldName = fieldMatch[1];
      const fieldBody = fieldMatch[2];
      const typeMatch = fieldBody.match(/type\s*:\s*([A-Za-z0-9_\.]+)/);
      const enumsMatch = fieldBody.match(/enum\s*:\s*\[([^\]]+)\]/);
      fields.push({
        name: fieldName,
        type: typeMatch ? typeMatch[1] : 'unknown',
        enum: enumsMatch ? enumsMatch[1].split(',').map(item => item.trim().replace(/["'`]/g, '')) : undefined,
      });
    }
  }
  return { name, fields };
}

function parseFrontendRoutes(content) {
  const routeItems = [];
  const routerBlock = content;
  const pathRegex = /path\s*:\s*['"`]([^'"`]+)['"`]/g;
  const componentRegex = /Component\s*:\s*([A-Za-z0-9_]+)/g;
  const elementRegex = /element\s*:\s*\(\s*<ProtectedRoute(?:[^>]+)?>(?:\s*<([A-Za-z0-9_]+)[^>]*)/g;
  const protectedRegex = /route\s+element\s*=\s*\([^\)]*<ProtectedRoute(?:[^>]+)?>(?:[^\)]*)/g;

  let pathMatch, componentMatch, elementMatch;
  const paths = [];
  while ((pathMatch = pathRegex.exec(routerBlock))) {
    paths.push(pathMatch[1]);
  }
  const components = [];
  while ((componentMatch = componentRegex.exec(routerBlock))) {
    components.push(componentMatch[1]);
  }
  while ((elementMatch = elementRegex.exec(routerBlock))) {
    components.push(elementMatch[1]);
  }
  for (let i = 0; i < paths.length; i++) {
    routeItems.push({ path: paths[i], component: components[i] || null });
  }
  return routeItems;
}

async function parseBackendRoutes() {
  const indexContent = await readFileSafe(path.join(serverDir, 'index.js'));
  const routeNames = [];
  const routeRegex = /app\.use\(['"`]\/api\/([^'"`]+)['"`],\s*([A-Za-z0-9_]+)\)/g;
  let m;
  while ((m = routeRegex.exec(indexContent))) {
    routeNames.push({ base: `/api/${m[1]}`, varName: m[2] });
  }
  const routeFiles = await listFiles(path.join(serverDir, 'routes'), '.js');
  const routes = [];
  for (const file of routeFiles) {
    const content = await readFileSafe(file);
    const items = parseRouterLines(content);
    const routeName = path.basename(file);
    const base = routeNames.find(r => r.varName && file.endsWith(`${r.varName}.js`))?.base || `/api/${path.basename(file, '.js')}`;
    routes.push({ file: path.relative(serverDir, file), base, endpoints: items });
  }
  return routes;
}

async function parseModels() {
  const files = await listFiles(path.join(serverDir, 'models'), '.js');
  const models = [];
  for (const file of files) {
    const content = await readFileSafe(file);
    const schema = parseModelSchema(content);
    schema.file = path.relative(serverDir, file);
    models.push(schema);
  }
  return models;
}

async function parseFrontend() {
  const routesFile = path.join(clientDir, 'src', 'app', 'routes.tsx');
  const content = await readFileSafe(routesFile);
  const routes = parseFrontendRoutes(content);
  const pagesDir = path.join(clientDir, 'src', 'app', 'pages');
  const pageFiles = await listFiles(pagesDir, '.tsx');
  const pages = pageFiles.map(file => ({ file: path.relative(clientDir, file), name: path.basename(file, '.tsx') }));
  return { routes, pages };
}

async function collectAuthInfo() {
  const authMiddleware = await readFileSafe(path.join(serverDir, 'middleware', 'auth.middleware.js'));
  const roles = new Set();
  const ownerRoutes = await readFileSafe(path.join(serverDir, 'routes', 'owner.routes.js'));
  const adminRoutes = await readFileSafe(path.join(serverDir, 'routes', 'admin.routes.js'));
  if (ownerRoutes.includes("stall_owner")) roles.add('stall_owner');
  if (adminRoutes.includes("admin")) roles.add('admin');
  const userModel = await readFileSafe(path.join(serverDir, 'models', 'User.model.js'));
  const enumMatch = userModel.match(/enum\s*:\s*\[([^\]]+)\]/);
  if (enumMatch) {
    enumMatch[1].split(',').map(i => i.trim().replace(/["'`]/g, '')).forEach(r => roles.add(r));
  }
  return { roles: Array.from(roles), authMiddleware: authMiddleware ? true : false };
}

async function generateContext() {
  const backendRoutes = await parseBackendRoutes();
  const models = await parseModels();
  const frontend = await parseFrontend();
  const auth = await collectAuthInfo();

  const context = {
    generatedAt: new Date().toISOString(),
    projectRoot: root,
    backend: {
      serverDir: path.relative(root, serverDir),
      routes: backendRoutes,
      models,
      auth,
    },
    frontend: {
      clientDir: path.relative(root, clientDir),
      routes: frontend.routes,
      pages: frontend.pages,
    },
    notes: {
      routeDiscovery: 'Backend routes inferred from server/routes/*.js and index.js base registration. Frontend routes inferred from client/src/app/routes.tsx.',
    },
  };

  await fs.writeFile(outputPath, JSON.stringify(context, null, 2), 'utf8');
  console.log(`Context written to ${outputPath}`);
}

generateContext().catch(err => {
  console.error('Context extraction failed:', err);
  process.exit(1);
});
