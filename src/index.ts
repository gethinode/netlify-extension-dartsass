// Documentation: https://sdk.netlify.com/docs

import { NetlifyExtension } from "@netlify/sdk";
import { DEFAULT_DART_SASS_VERSION } from "./schema/team-config.js";
import type { TeamConfig } from "./schema/team-config.js";

const extension = new NetlifyExtension<Record<string, never>, TeamConfig>();

extension.addBuildEventHandler("onPreBuild", async ({ netlifyConfig, teamConfiguration }) => {
  // If the build event handler is not enabled, return early
  if (!process.env["NETLIFY_EXTENSION_DARTSASS_ENABLED"]) {
    return;
  }

  // Obtain Dart Sass version with priority: env var > team config > default
  const teamVersion = teamConfiguration?.dartsassVersion;
  const envVersion = netlifyConfig.build.environment.DART_SASS_VERSION;

  let DART_SASS_VERSION = envVersion || teamVersion || DEFAULT_DART_SASS_VERSION;
  console.log(`Installing Dart Sass v${DART_SASS_VERSION}`);
  
  // Define the Dart Sass installation command
  // See https://gohugo.io/host-and-deploy/host-on-netlify/ for more information
  //
  // curl flags, deliberately:
  //   -f  fail with a non-zero exit on HTTP errors. Without it curl writes the
  //       error body to the tarball and exits 0, so the failure only surfaces
  //       later as a confusing "gzip: stdin: not in gzip format" from tar.
  //   -S  still print the reason for a failure even though -s is set.
  //   --retry ... ride out transient GitHub/CDN errors instead of failing the build.
  //   -o  write to a fixed filename. -J (Content-Disposition) refuses to
  //       overwrite an existing file, which makes a failed build sticky.
  const tarball = `dart-sass-${DART_SASS_VERSION}-linux-x64.tar.gz`;
  const url = `https://github.com/sass/dart-sass/releases/download/${DART_SASS_VERSION}/${tarball}`;

  let newCommand =
    `curl -fsSL --retry 5 --retry-all-errors --retry-delay 2 -o "${tarball}" "${url}" && \
    tar -xzf "${tarball}" && \
    rm -f "${tarball}" && \
    export PATH="$PWD/dart-sass:$PATH"`


  // Run the installation command before the build command
    netlifyConfig.build.command = netlifyConfig.build.command
      ? `${newCommand} && ${netlifyConfig.build.command}`
      : newCommand;

});
export { extension };
