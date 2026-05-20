import path from "path";
import fs from "fs-extra";
import yaml from "js-yaml";
import prettier from "prettier";
import j2s from "joi-to-swagger";
import { routePaths } from "../shared/constants";
import { routes } from "../gateways/client/routes.index";

// Get project root
const getProjectRoot = (): string => {
  let currentDir = __dirname;
  while (currentDir !== path.dirname(currentDir)) {
    if (fs.existsSync(path.join(currentDir, "package.json"))) {
      return currentDir;
    }
    currentDir = path.dirname(currentDir);
  }
  return path.join(__dirname, "..", "..");
};

const projectRoot = getProjectRoot();
const outputBase = path.join(projectRoot, "src", "docs", "schema");

interface RouteLayer {
  name?: string;
  handle?: any;
  route?: {
    path: string;
    methods: { [key: string]: boolean };
    stack: any[];
  };
  regexp?: RegExp;
}

const schemaPaths: { [key: string]: string } = {
  clientRoutes: routePaths.publicRoutes, // Client routes map to publicRoutes in schema
  // Add more mappings as needed
  // buyerRoutes: routePaths.buyerRoutes,
  // sellerRoutes: routePaths.sellerRoutes,
};

const ensureDir = (dir: string): void => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

// Get route security configuration
const getRouteSecurity = (schemaPath: string): any[] => {
  const securityAuths: { [key: string]: any[] } = {
    [routePaths.publicRoutes]: [{ BasicAuth: [] }],
    [routePaths.clientRoutes]: [
      { BasicAuth: [] },
      { AccessTokenAuth: [] },
    ],
    // Add more route types as needed
    [routePaths.buyerRoutes]: [
      { BasicAuth: [] },
      { AccessTokenAuth: [] },
    ],
    [routePaths.sellerRoutes]: [
      { BasicAuth: [] },
      { AccessTokenAuth: [] },
    ],
  };
  return securityAuths[schemaPath] || [{ BasicAuth: [] }];
};


// Extract path from regexp - improved for Express 5
const extractPathFromRegexp = (regexp: RegExp): string => {
  const source = regexp.source;
  
  // Handle patterns like: ^\\/banner\\/?(?=\\/|$)
  // Extract the path segment after ^\\/
  const pathMatch = source.match(/^\^\\?\/([a-zA-Z0-9_-]+)/);
  if (pathMatch) {
    return "/" + pathMatch[1];
  }
  
  // Handle root path patterns: ^\\/?(?=\\/|$)
  if (source === "^\\/?(?=\\/|$)" || source === "^\\/?$" || source.startsWith("^\\/?(?=")) {
    return "";
  }
  
  // Try to extract any path segment
  const segmentMatch = source.match(/\\\/([a-zA-Z0-9_-]+)/);
  if (segmentMatch) {
    return "/" + segmentMatch[1];
  }
  
  return "";
};

// Process routes recursively
const processRoutes = (
  router: any,
  basePath: string = "",
  schemaPath: string,
  routeName: string = "root"
): void => {
  if (!router || !router.stack) return;

  const yamlDoc: any = {};

  for (const layer of router.stack as RouteLayer[]) {
    // Handle sub-routers (nested routers)
    if (layer.name === "router" && layer.handle && layer.handle.stack) {
      const regexpSource = layer.regexp?.source || "";
      let subBasePath = extractPathFromRegexp(layer.regexp || /^/);
      
      // Debug: log all regexp patterns to understand structure
      console.log(`    Router layer - name: ${layer.name}, regexp: ${layer.regexp?.source || "none"}, keys: ${Object.keys(layer).join(", ")}`);
      
      // Try to get path from layer keys if available
      if ((layer as any).path) {
        subBasePath = (layer as any).path;
        console.log(`    Found path in layer: ${subBasePath}`);
      }
      
      // Try to extract mount path from regexp more aggressively
      // Express patterns: ^\\/banner\\/?(?=\\/|$) or similar
      if (!subBasePath && regexpSource) {
        // Pattern 1: ^\\/banner - direct path match
        const pattern1 = regexpSource.match(/^\^\\?\/([a-zA-Z0-9_-]+)/);
        if (pattern1) {
          subBasePath = "/" + pattern1[1];
        } else {
          // Pattern 2: Look for any path segment after ^\/
          // Try to find path segments in the regexp
          const segments = regexpSource.match(/\\\/([a-zA-Z0-9_-]+)/g);
          if (segments && segments.length > 0) {
            for (const segment of segments) {
              const pathPart = segment.replace(/\\/g, "").replace("/", "");
              if (pathPart && pathPart !== "api" && pathPart.length > 0) {
                subBasePath = "/" + pathPart;
                break;
              }
            }
          }
        }
      }
      
      console.log(`    Extracted subBasePath: "${subBasePath}" from regexp: ${regexpSource}`);
      
      const subRouteName = subBasePath.replace("/", "") || routeName;
      
      // Recursively process nested router
      processRoutes(
        layer.handle,
        `${basePath}${subBasePath}`,
        schemaPath,
        subRouteName
      );
    }
    
    // Handle direct routes
    if (layer.route) {
      const rawPath = layer.route.path.replace(/:([a-zA-Z_]+)/g, "{$1}");
      // Combine schema path, base path (from nested routers), and route path
      let fullPath = `/${schemaPath}${basePath}${rawPath}`.replace(/\/+/g, "/");
      
      // Clean up the path - remove duplicate slashes and trailing slashes (except root)
      if (fullPath !== "/") {
        fullPath = fullPath.replace(/\/+$/, "");
      }
      const methods = Object.keys(layer.route.methods)
        .filter((m) => layer.route?.methods[m])
        .map((m) => m.toLowerCase());

      if (!yamlDoc[fullPath]) {
        yamlDoc[fullPath] = {};
      }

      for (const method of methods) {
        let schemaProps: any = {};
        let paramProps: any = {};
        let queryProps: any = {};

        // Extract schema from validation middleware
        if (layer.route.stack) {
          for (const routeLayer of layer.route.stack) {
            if (routeLayer.handle && (routeLayer.handle as any)._joiSchema) {
              const schema = (routeLayer.handle as any)._joiSchema;

              // Handle params schema
              if (schema.params) {
                try {
                  const { swagger: swaggerParamsSchema } = j2s(schema.params);
                  paramProps = swaggerParamsSchema.properties || {};
                } catch (error) {
                  console.warn(
                    `Error converting params schema for ${fullPath}:`,
                    error
                  );
                }
              }

              // Handle body schema
              if (schema.body) {
                try {
                  const { swagger: swaggerBodySchema } = j2s(schema.body);
                  schemaProps = swaggerBodySchema.properties || {};
                } catch (error) {
                  console.warn(
                    `Error converting body schema for ${fullPath}:`,
                    error
                  );
                }
              }

              // Handle query schema
              if (schema.query) {
                try {
                  const { swagger: swaggerQuerySchema } = j2s(schema.query);
                  queryProps = swaggerQuerySchema.properties || {};
                } catch (error) {
                  console.warn(
                    `Error converting query schema for ${fullPath}:`,
                    error
                  );
                }
              }
              break; // Found validation middleware, no need to continue
            }
          }
        }

        // Only create requestBody if POST, PATCH or PUT method and body schema exists
        const requestBody =
          ["post", "patch", "put"].includes(method) &&
          Object.keys(schemaProps).length > 0
            ? {
                required: true,
                content: {
                  "application/json": {
                    schema: {
                      type: "object",
                      properties: schemaProps,
                    },
                  },
                },
              }
            : undefined;

        // Process path parameters
        const pathParameters =
          Object.keys(paramProps).length > 0
            ? Object.entries(paramProps).map(([key, value]: [string, any]) => ({
                name: key,
                in: "path",
                required: true,
                schema: value,
              }))
            : [];

        // Process query parameters
        const queryParameters =
          Object.keys(queryProps).length > 0
            ? Object.entries(queryProps).map(([key, value]: [string, any]) => ({
                name: key,
                in: "query",
                required: false,
                schema: value,
              }))
            : [];

        // Add x-access-key header parameter for authenticated routes
        const headerParameters: any[] = [];
        const routeSecurity = getRouteSecurity(schemaPath);
        const needsAccessToken = routeSecurity.some(
          (auth: any) => auth.AccessTokenAuth
        );

        if (needsAccessToken) {
          headerParameters.push({
            name: "x-access-key",
            in: "header",
            required: true,
            description: "Access token obtained from login",
            schema: {
              type: "string",
              example: "your-access-token-here",
            },
          });
        }

        // Combine all parameters
        const parameters =
          [...pathParameters, ...queryParameters, ...headerParameters].length >
          0
            ? [...pathParameters, ...queryParameters, ...headerParameters]
            : undefined;

        yamlDoc[fullPath][method] = {
          tags: [`${schemaPath.replace("Routes", "")} - ${routeName}`],
          summary: "",
          security: routeSecurity,
          parameters: parameters,
          requestBody: requestBody,
          responses: {
            200: { description: "OK" },
            401: {
              description:
                "Unauthorized - Invalid or missing authentication credentials",
            },
            403: {
              description:
                "Forbidden - Valid credentials but insufficient permissions",
            },
          },
        };
      }
    }
  }

  // Write YAML file if we have routes
  if (Object.keys(yamlDoc).length > 0) {
    const dir = path.join(outputBase, schemaPath, routeName);
    ensureDir(dir);
    const outFile = path.join(dir, `${routeName}.yml`);
    const rawYaml = yaml.dump(yamlDoc);

    prettier
      .format(rawYaml, { parser: "yaml" })
      .then((yamlStr) => {
        fs.writeFileSync(outFile, yamlStr, "utf8");
        console.log(`Generated: ${outFile}`);
      })
      .catch((error) => {
        console.error(`Error formatting ${outFile}:`, error);
        // Write unformatted YAML as fallback
        fs.writeFileSync(outFile, rawYaml, "utf8");
      });
  }
};

// Main execution
console.log("Available routes:", Object.keys(routes));
console.log("Schema paths:", schemaPaths);

for (const [key, routeModule] of Object.entries(routes)) {
  console.log(`\nProcessing route key: ${key}`);
  if (!routeModule || !(routeModule as any).stack) {
    console.log(`Route module ${key} has no stack, skipping`);
    continue;
  }

  const schemaPath = schemaPaths[key];
  if (!schemaPath) {
    console.log(`No schema path defined for ${key}, skipping`);
    continue;
  }

  console.log(`Processing schema path: ${schemaPath}`);
  processRoutes(routeModule as any, "", schemaPath);
}

console.log("\nSwagger schema generation complete!");

