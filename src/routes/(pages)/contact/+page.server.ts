import { fail } from "@sveltejs/kit";
import { env } from "$env/dynamic/private";
import { sendBrevoEmail } from "$lib/server/brevo";
import type { Actions } from "./$types";

/** Minimal HTML escape for visitor input embedded in the notification email. */
function escapeHtml(value: string): string {
    return value
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

export const actions: Actions = {
    default: async ({ request }) => {
        const data = await request.formData();
        const name = data.get("name")?.toString().trim() ?? "";
        const email = data.get("email")?.toString().trim() ?? "";
        const message = data.get("message")?.toString().trim() ?? "";
        const website = data.get("website")?.toString().trim() ?? "";

        if (website) {
            // Honeypot: a bot filled the hidden field. Discard silently —
            // the response is indistinguishable from a successful send.
            return { success: true as const };
        }

        if (!name || !email || !message) {
            return fail(400, { error: "missing_fields" as const });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return fail(400, { error: "invalid_email" as const });
        }

        try {
            await sendBrevoEmail(env.BREVO_API_KEY ?? "", {
                sender: { email: "contact@henga.dev" },
                to: [{ email: "contact@henga.dev" }],
                replyTo: { email, name },
                subject: `Portfolio contact — ${name}`,
                textContent: `Name: ${name}\nEmail: ${email}\n\n${message}`,
                htmlContent: `<p>Name: ${escapeHtml(name)}</p><p>Email: ${escapeHtml(email)}</p><p style="white-space: pre-wrap;">${escapeHtml(message)}</p>`,
            });
        } catch (err) {
            console.error("Brevo error:", err);
            return fail(500, { error: "send_failed" as const });
        }

        return { success: true as const };
    },
};
