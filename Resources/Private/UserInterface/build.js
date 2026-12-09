import { build } from "esbuild";
import { neosUiExtensibility } from "@mhsdesign/esbuild-neos-ui-extensibility";

build({
    logLevel: "info",
    minify: true,
    sourcemap: true,
    bundle: true,
    format: "iife",
    entryPoints: {
        "Plugin": "src/manifest.jsx",
    },
    outdir: "../../Public/UserInterface",
    plugins: [
        neosUiExtensibility()
    ],
})
