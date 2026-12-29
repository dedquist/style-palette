export function ShowcaseFooter() {
  return (
    <footer className="border-t border-border px-5 py-6 text-sm text-muted-foreground">
      <div className="mx-auto max-w-2xl space-y-3">
        <p>Refined Modern Tech · A shared foundation, your own color.</p>
        <details id="privacy">
          <summary className="cursor-pointer py-2 font-medium text-foreground">
            Privacy and storage
          </summary>
          <div className="space-y-2">
            <p>
              These examples run in your browser. The demo keeps your choices in memory. Its forms
              do not send invitations or create accounts. Use sample data only. Copy CSS writes to
              your clipboard when you request it.
            </p>
            <p>
              Your browser handles scroll positions when you go back. The router checks this tab for
              older saved positions. If a page update prevents a file from loading, it may save the
              error message in this tab to avoid repeated reloads.
            </p>
            <p>
              The site serves its own example images and fonts. The hosting service receives
              technical information such as your IP address and the requested page. Its cookies,
              logging and retention depend on the deployment.
            </p>
            <p>
              For questions about the site or access to your data, email{" "}
              <a className="underline" href="mailto:kontakt@dedquist.se">
                kontakt@dedquist.se
              </a>
              .
            </p>
          </div>
        </details>
        <details id="terms">
          <summary className="cursor-pointer py-2 font-medium text-foreground">
            Demo terms and license
          </summary>
          <p>
            Use fictional details in example forms. The project’s original code and documentation
            are subject to the restrictions in the{" "}
            <a
              className="underline"
              href="https://github.com/dedquist/style-palette/blob/main/LICENSE"
              rel="noreferrer"
            >
              MITNC-1.0 license
            </a>
            . Review it before reusing or distributing the code. Third-party components and fonts
            retain their own licenses.
          </p>
        </details>
      </div>
    </footer>
  );
}
