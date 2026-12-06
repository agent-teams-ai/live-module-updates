import { assemblyFor, declareModule, defineContract, group, implement, input, type CapabilitiesOf } from "@get-modular/assembly";
import { required } from "@get-modular/core";
import type { Resources } from "@get-modular/resources";
import type { Sha256 } from "@extension-foundation/node-artifact";

interface ReadPort { readonly read: () => { readonly revision: number; readonly text: string } }
interface Factory { readonly createDocumentView: (port: ReadPort, note: string) => unknown }
interface View { readonly render: () => unknown }
function isView(value: unknown): value is View {
  return typeof value === "object" && value !== null && !Array.isArray(value) && "render" in value && typeof value.render === "function";
}
const SignedFactory = defineContract<Factory>()({ id: "fixture/signed-document/factory", revision: 1 });
interface Capabilities extends CapabilitiesOf<typeof SignedFactory> {}

const renderModule = implement<Capabilities>()(declareModule({
  moduleId: "fixture/signed-document", implementationId: "fixture/signed-document/render",
  owner: { authority: "fixture", path: ["signed-document"] }, provides: [],
  slots: [SignedFactory.slot("factory", required())],
}), async dependencies => ({
  instance: { render: (port: ReadPort, note: string): string => {
    const view = dependencies.factory.createDocumentView(port, note);
    if (!isView(view)) { throw new Error("installed.invalid-document-view"); }
    const result: unknown = view.render();
    if (typeof result !== "string") { throw new Error("installed.invalid-document-result"); }
    return result;
  } },
  capabilities: {},
}));

/** Bind the verified factory to the actual GM closure inside the original generation scope.
 * The document/asset owners still supply the invocation's current permitted read port and note.
 */
export async function composeSignedDocument(factory: Factory, artifactDigest: Sha256, resources: Resources) {
  const verified = input<Capabilities>()(declareModule({
    moduleId: "fixture/signed-document/factory", implementationId: "fixture/signed-document/factory/sha256-" + artifactDigest.slice(7),
    owner: { authority: "fixture", path: ["signed-document"] }, provides: [SignedFactory.provide()], slots: [],
  }));
  const prepared = await assemblyFor<Capabilities>().prepare({
    profileId: "fixture/signed-document", modules: [group("signed-document", [renderModule])] as const,
    roots: { view: renderModule }, inputs: { verified },
  });
  if (prepared.status !== "prepared") { throw new Error("installed.signed-composition-refused", { cause: prepared }); }
  const built = await prepared.prepared.run({ scope: resources, signal: resources.signal,
    inputs: { verified: { "fixture/signed-document/factory": factory } } });
  if (built.status !== "succeeded") { throw new Error("installed.signed-construction-refused", { cause: built }); }
  return { render: built.roots.view.render, binding: { artifactDigest, planDigest: prepared.composition.digest } };
}
