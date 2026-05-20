import fs from "fs-extra";
import path from "path";
import yaml from "js-yaml";
import swaggerDef from "../swaggerDef";

interface SwaggerPaths {
  [key: string]: any;
}

const loadSchema = (dirPath: string): SwaggerPaths => {
  const paths: SwaggerPaths = {};
  
  const walk = (currentDir: string): void => {
    if (!fs.existsSync(currentDir)) {
      fs.mkdirSync(currentDir, { recursive: true });
    }

    const entries = fs.readdirSync(currentDir, { withFileTypes: true });
    for (const entry of entries) {
      const entryPath = path.join(currentDir, entry.name);
      if (entry.isDirectory()) {
        walk(entryPath);
      } else if (entry.name.endsWith(".yml") || entry.name.endsWith(".yaml")) {
        const doc = yaml.load(fs.readFileSync(entryPath, "utf8")) as SwaggerPaths;
        Object.assign(paths, doc);
      }
    }
  };
  
  walk(dirPath);
  return paths;
};

// Resolve docs dir: prefer same parent as this file (dist/docs in prod, src/docs in dev)
const docsDirFromFile = path.join(__dirname, "..");
const componentYamlFromFile = path.join(docsDirFromFile, "components.yml");
const schemaPathFromFile = path.join(docsDirFromFile, "schema");

// Use dist/docs or src/docs depending on where we run (fallback for old Docker images)
const componentYamlPath = fs.existsSync(componentYamlFromFile)
  ? componentYamlFromFile
  : path.join(process.cwd(), "src", "docs", "components.yml");
const swaggerSchemaPath = fs.existsSync(schemaPathFromFile)
  ? schemaPathFromFile
  : path.join(process.cwd(), "src", "docs", "schema");

const components = (yaml.load(fs.readFileSync(componentYamlPath, "utf8")) as { components: any }).components;
const paths = loadSchema(swaggerSchemaPath);

const swaggerSpec = {
  ...swaggerDef,
  components,
  paths,
};

export default swaggerSpec;

