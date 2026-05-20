import path from "path";
import fs from "fs-extra";

type Options = {
  moduleName: string;
  withValidation: boolean;
  force: boolean;
};

const toKebabCase = (value: string): string => {
  const trimmed = value.trim();
  const replaced = trimmed
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-");
  return replaced.toLowerCase();
}

const toCamelCase = (value: string): string => {
  return value
    .trim()
    .split(/[-_\s]+/g)
    .filter(Boolean)
    .map((part, idx) => {
      const lower = part.toLowerCase();
      if (idx === 0) return lower;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join("");
}

const toPascalCase = (value: string): string => {
  const camel = toCamelCase(value);
  return camel.charAt(0).toUpperCase() + camel.slice(1);
}

const parseArgs = (argv: string[]): Options => {
  const args = argv.slice(2);
  const moduleNameArg = args.find((a) => !a.startsWith("-"));

  if (!moduleNameArg) {
    throw new Error(
      "Missing module name. Example: pnpm generate:module auction",
    );
  }

  const withValidation = !args.includes("--no-validation");
  const force = args.includes("--force");

  return {
    moduleName: moduleNameArg,
    withValidation,
    force,
  };
}

const makeIndexTs = (moduleBase: string, withValidation: boolean): string => {
  const camel = toCamelCase(moduleBase);
  const lines = [
    `export { default as ${camel}Routes } from "./${moduleBase}.routes";`,
    `export { ${camel}Controller } from "./${moduleBase}.controller";`,
    `export { ${camel}Service } from "./${moduleBase}.service";`,
  ];
  if (withValidation) {
    lines.push(
      `export { ${camel}Validation } from "./${moduleBase}.validation";`,
    );
  }
  lines.push(`export * from "./${moduleBase}.types";`);
  lines.push("");
  return lines.join("\r\n");
}

const makeControllerTs = (moduleBase: string): string => {
  const pascal = toPascalCase(moduleBase);
  const camel = toCamelCase(moduleBase);
  return [
    `import { Request, Response, NextFunction } from "express";`,
    `import httpStatus from "http-status";`,
    `import { ${camel}Service } from "./${moduleBase}.service";`,
    `import { handleControllerError } from "@shared/utils";`,
    ``,
    `export class ${pascal}Controller {`,
    `  async health(_req: Request, res: Response, next: NextFunction): Promise<void> {`,
    `    try {`,
    `      const result = await ${camel}Service.health();`,
    `      res.status(httpStatus.OK).json({ status: true, data: result });`,
    `    } catch (error) {`,
    `      handleControllerError(error, next);`,
    `    }`,
    `  }`,
    `}`,
    ``,
    `export const ${camel}Controller = new ${pascal}Controller();`,
    ``,
  ].join("\r\n");
}

const makeServiceTs = (moduleBase: string): string => {
  const pascal = toPascalCase(moduleBase);
  const camel = toCamelCase(moduleBase);
  return [
    `export class ${pascal}Service {`,
    `  async health(): Promise<{ ok: true; module: string }> {`,
    `    return { ok: true, module: "${moduleBase}" };`,
    `  }`,
    `}`,
    ``,
    `export const ${camel}Service = new ${pascal}Service();`,
    ``,
  ].join("\r\n");
}

const makeRoutesTs = (moduleBase: string, withValidation: boolean): string => {
  const camel = toCamelCase(moduleBase);
  const maybeImports = withValidation
    ? [
        `import validate from "@middleware/validate.middleware";`,
        `import { ${camel}Validation } from "./${moduleBase}.validation";`,
      ]
    : [];

  const routeLine = withValidation
    ? `router.route("/health").get(validate(${camel}Validation.health), ${camel}Controller.health.bind(${camel}Controller));`
    : `router.route("/health").get(${camel}Controller.health.bind(${camel}Controller));`;

  return [
    `import { Router } from "express";`,
    ...maybeImports,
    `import { ${camel}Controller } from "./${moduleBase}.controller";`,
    ``,
    `const router: Router = Router();`,
    ``,
    routeLine,
    ``,
    `export default router;`,
    ``,
  ].join("\r\n");
}

const makeTypesTs = (moduleBase: string): string => {
  const pascal = toPascalCase(moduleBase);
  return [
    `export interface ${pascal}ServiceResponse<TData> {`,
    `  status: boolean;`,
    `  data?: TData;`,
    `  statusCode?: number;`,
    `  message?: string;`,
    `}`,
    ``,
  ].join("\r\n");
}

const makeValidationTs = (moduleBase: string): string => {
  return [
    `import Joi from "joi";`,
    ``,
    `export const ${toCamelCase(moduleBase)}Validation = {`,
    `  health: {`,
    `    query: Joi.object().keys({}),`,
    `  },`,
    `};`,
    ``,
  ].join("\r\n");
}

async function writeFileEnsuring(
  filePath: string,
  content: string,
  force: boolean,
): Promise<void> {
  const exists = await fs.pathExists(filePath);
  if (exists && !force) {
    throw new Error(
      `Refusing to overwrite existing file: ${path.relative(process.cwd(), filePath)} (use --force)`,
    );
  }
  await fs.ensureDir(path.dirname(filePath));
  await fs.writeFile(filePath, content, "utf8");
}

async function main(): Promise<void> {
  const { moduleName, withValidation, force } = parseArgs(process.argv);
  const moduleBase = toKebabCase(moduleName);

  if (!/^[a-z][a-z0-9-]*$/.test(moduleBase)) {
    throw new Error(
      `Invalid module name "${moduleName}". Use letters/numbers and hyphens (example: "vehicle-history").`,
    );
  }

  const moduleDir = path.join(process.cwd(), "src", "modules", moduleBase);
  await fs.ensureDir(moduleDir);

  const files: Array<{ name: string; content: string }> = [
    { name: `${moduleBase}.controller.ts`, content: makeControllerTs(moduleBase) },
    { name: `${moduleBase}.routes.ts`, content: makeRoutesTs(moduleBase, withValidation) },
    { name: `${moduleBase}.service.ts`, content: makeServiceTs(moduleBase) },
    { name: `${moduleBase}.types.ts`, content: makeTypesTs(moduleBase) },
    { name: `index.ts`, content: makeIndexTs(moduleBase, withValidation) },
  ];

  if (withValidation) {
    files.splice(4, 0, {
      name: `${moduleBase}.validation.ts`,
      content: makeValidationTs(moduleBase),
    });
  }

  for (const file of files) {
    const outPath = path.join(moduleDir, file.name);
    await writeFileEnsuring(outPath, file.content, force);
  }

  // eslint-disable-next-line no-console
  console.log(
    `Created module "${moduleBase}" in ${path.relative(process.cwd(), moduleDir)}`,
  );
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  // eslint-disable-next-line no-console
  console.error(message);
  process.exitCode = 1;
});

