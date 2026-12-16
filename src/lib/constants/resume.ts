import { version } from "$app/environment";

// Cloudflare caches the PDFs for hours. `version` changes on every build, so the
// links point to a fresh URL as soon as a new resume is deployed.
export function resumePath(locale: string | null | undefined): string {
    const file = locale === "fr" ? "Henry_Gary_Resume_FR.pdf" : "Henry_Gary_Resume.pdf";
    return `/${file}?v=${version}`;
}
