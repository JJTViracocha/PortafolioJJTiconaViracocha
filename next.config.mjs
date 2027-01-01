export default {
  output: "export",
  trailingSlash: true,
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
  images: { unoptimized: true },
  devIndicators: false,
  experimental: { cpus: 3, useTypeScriptCli: false, workerThreads: true },
};
