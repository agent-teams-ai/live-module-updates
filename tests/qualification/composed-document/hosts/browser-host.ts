import { createBrowserEnvironment } from "./browser-environment.js";
import { runHostCases, type CampaignOptions } from "./host-cases.js";
import type { ArtifactInputs } from "./environment.js";
import { runLiveUiCase } from "./live-ui-case.js";

export const runBrowserCases = (artifacts: ArtifactInputs, options?: CampaignOptions) => options?.caseName === "live-ui-retained-interaction"
  ? runLiveUiCase(artifacts) : runHostCases(createBrowserEnvironment, artifacts, options);
