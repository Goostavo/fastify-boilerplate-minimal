# Getting Started with [Fastify-CLI](https://www.npmjs.com/package/fastify-cli)

This project was bootstrapped with Fastify-CLI and converted to TypeScript.

## Scripts

- `npm run dev` Start in watch mode using ts-node (no build step, fast iteration)
- `npm run build` Compile TypeScript to `dist`
- `npm start` Run the compiled app from `dist`
- `npm test` Build then run the Node.js test runner tests

## Project layout

- `src/` TypeScript source (app, plugins, routes)
- `dist/` Compiled JavaScript output (gitignored)

## Adding new routes/plugins

Add `.ts` files under `src/routes` or `src/plugins` and they will be auto-loaded by `@fastify/autoload`.

## Learn More

To learn Fastify, check out the [Fastify documentation](https://fastify.dev/docs/latest/).
