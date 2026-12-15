/**
 * Bundle `@babel/runtime` in the server build.
 *
 * `@adobe/react-spectrum` pulls in packages (such as `@spectrum-icons/ui`)
 * that import `@babel/runtime` helpers. Volto's server build leaves
 * dependencies out of the bundle and requires them at runtime from Volto's
 * own folder, where pnpm does not expose `@babel/runtime` once development
 * dependencies are not installed (as in a production image). Bundling it
 * lets webpack resolve it from the package that imports it instead.
 */
const BUNDLED = [/^@babel\/runtime(\/|$)/];

const isBundled = (request) =>
  typeof request === 'string' && BUNDLED.some((re) => re.test(request));

const plugins = (defaultPlugins) => defaultPlugins;

const modify = (config, { target }) => {
  if (target !== 'node' || !Array.isArray(config.externals)) {
    return config;
  }
  config.externals = config.externals.map((external) => {
    if (typeof external !== 'function') {
      return external;
    }
    return (...args) => {
      // webpack 5 calls externals with ({ context, request, ... }, callback).
      const [data, callback] = args;
      const request = data && data.request ? data.request : args[1];
      if (isBundled(request)) {
        const cb = data && data.request ? callback : args[2];
        return cb();
      }
      return external(...args);
    };
  });
  return config;
};

module.exports = { plugins, modify };
