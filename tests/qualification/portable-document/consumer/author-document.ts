/** Independently authored headless behavior: the Host supplies the required read port. */
export interface AuthorDocumentPort {
  readonly read: () => { readonly revision: number; readonly text: string };
}
export interface AuthorDocumentView { readonly render: () => string }

export function createPlainDocumentView(document: AuthorDocumentPort, note: string): AuthorDocumentView {
  return { render: () => {
    const current = document.read();
    return note + "\nDocument r" + current.revision + "\n" + current.text;
  } };
}

export function createMarkedDocumentView(document: AuthorDocumentPort, note: string): AuthorDocumentView {
  return { render: () => {
    const current = document.read();
    return note + "\n[Document r" + current.revision + "]\n> " + current.text;
  } };
}
