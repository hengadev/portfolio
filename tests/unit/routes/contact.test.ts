// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const sendBrevoEmail = vi.hoisted(() => vi.fn());

vi.mock("$lib/server/brevo", () => ({ sendBrevoEmail }));
vi.mock("$env/dynamic/private", () => ({ env: { BREVO_API_KEY: "xkeysib-test" } }));

import { actions } from "../../../src/routes/(pages)/contact/+page.server";

function makeEvent(fields: Record<string, string>) {
    const formData = new FormData();
    for (const [key, value] of Object.entries(fields)) formData.set(key, value);
    return { request: new Request("http://localhost/contact", { method: "POST", body: formData }) };
}

const valid = {
    name: "Ada Lovelace",
    email: "ada@example.com",
    message: "Hello, I'd like to discuss a project.",
    website: "",
};

describe("contact action", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        sendBrevoEmail.mockResolvedValue("<abc@smtp-relay.mailin.fr>");
    });

    it("sends one email via Brevo and succeeds", async () => {
        const result = await actions.default(makeEvent(valid) as any);

        expect(result).toEqual({ success: true });
        expect(sendBrevoEmail).toHaveBeenCalledTimes(1);
        const [apiKey, email] = sendBrevoEmail.mock.calls[0];
        expect(apiKey).toBe("xkeysib-test");
        expect(email.sender).toEqual({ email: "contact@henga.dev" });
        expect(email.to).toEqual([{ email: "contact@henga.dev" }]);
        expect(email.replyTo).toEqual({ email: "ada@example.com", name: "Ada Lovelace" });
    });

    it("escapes visitor input in the notification email's HTML", async () => {
        const result = await actions.default(
            makeEvent({ ...valid, message: "<script>alert(1)</script>" }) as any,
        );

        expect(result).toEqual({ success: true });
        const [, email] = sendBrevoEmail.mock.calls[0];
        expect(email.htmlContent).toContain("&lt;script&gt;");
        expect(email.htmlContent).not.toContain("<script>");
    });

    it("discards a filled honeypot silently, sending nothing", async () => {
        const result = await actions.default(makeEvent({ ...valid, website: "http://spam.example" }) as any);

        expect(result).toEqual({ success: true });
        expect(sendBrevoEmail).not.toHaveBeenCalled();
    });

    it("fails with missing_fields when a field is empty", async () => {
        const result = await actions.default(makeEvent({ ...valid, name: "" }) as any);

        expect((result as any).status).toBe(400);
        expect((result as any).data.error).toBe("missing_fields");
        expect(sendBrevoEmail).not.toHaveBeenCalled();
    });

    it("fails with invalid_email for a malformed address", async () => {
        const result = await actions.default(makeEvent({ ...valid, email: "not-an-email" }) as any);

        expect((result as any).status).toBe(400);
        expect((result as any).data.error).toBe("invalid_email");
        expect(sendBrevoEmail).not.toHaveBeenCalled();
    });

    it("fails with send_failed when Brevo throws", async () => {
        sendBrevoEmail.mockRejectedValue(new Error("Brevo unreachable"));

        const result = await actions.default(makeEvent(valid) as any);

        expect((result as any).status).toBe(500);
        expect((result as any).data.error).toBe("send_failed");
    });
});
