// @vitest-environment node
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import RootLayout, { metadata } from "../app/layout";
import Home from "../app/page";
import { t } from "../lib/i18n/en";
vi.mock("next/font/local", () => ({
  default: () => ({ variable: "--inter" }),
}));
it("renders the HUEFORGE home page with the system theme and accessible controls", () => {
  const markup = renderToStaticMarkup(
    <RootLayout>
      <Home />
    </RootLayout>,
  );
  expect(metadata.title).toBe("HUEFORGE");
  expect(markup).toContain('lang="en"');
  expect(markup).toContain('data-theme="system"');
  expect(markup).toContain(`aria-label="${t.theme}"`);
  expect(markup).toContain(t.how);
});
vi.mock("next/navigation", () => ({
  useRouter: () => ({}),
  usePathname: () => "/",
}));
