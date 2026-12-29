import { ShowcaseLayout } from "../showcase/layout";
import { Button } from "../design-system/components/button";
import { ButtonLink } from "../design-system/components/button-link";
import { Toaster } from "../design-system/components/toast";
import { TooltipProvider } from "../design-system/components/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1>
          <span className="block text-7xl font-bold text-foreground">404</span>{" "}
          <span className="block mt-4 text-xl font-semibold text-foreground">Page not found</span>
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          {/* Keep Forward working even when the 404 reloads before hydration. */}
          <ButtonLink href="/">Go home</ButtonLink>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  useEffect(() => {
    reportLovableError();
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button
            type="button"
            onClick={() => {
              router.invalidate();
              reset();
            }}
          >
            Try again
          </Button>
          <ButtonLink href="/" variant="outline">
            Go home
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  // A missing child can still have a matched parent. Use the same boundary
  // flag that TanStack Router uses to render the root not-found outlet.
  head: ({ match }) => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      ...(match._notFound
        ? [
            { title: "Page not found — Refined Modern Tech" },
            { name: "robots", content: "noindex" },
            { name: "description", content: "Return to the overview to browse the design system." },
            { property: "og:title", content: "Page not found — Refined Modern Tech" },
          ]
        : [
            { title: "Refined Modern Tech" },
            { name: "description", content: "A reusable design language for every project." },
            { property: "og:title", content: "Refined Modern Tech" },
            {
              property: "og:description",
              content: "A reusable design language for every project.",
            },
          ]),
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="scroll-pt-28">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              'window.dataLayer=window.dataLayer||[];window.dataLayer.push(["consent","default",{analytics_storage:"denied"}]);',
          }}
        />
        <HeadContent />
      </head>
      <body data-lov-no-capture="" data-lovable-block="">
        <TooltipProvider>
          {children}
          <Toaster />
        </TooltipProvider>
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Keep preview preferences in memory across nested routes. */}
      <ShowcaseLayout>
        <Outlet />
      </ShowcaseLayout>
    </QueryClientProvider>
  );
}
