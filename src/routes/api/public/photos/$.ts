import { createFileRoute } from "@tanstack/react-router";

// Serves the piece photos the admin uploaded. They are public shop pictures, nothing private:
// the handler only ever reads one image file from the photo bucket, by its exact name.
const PHOTO_PATH = /^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(webp|png|jpg)$/;

export const Route = createFileRoute("/api/public/photos/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const path = params._splat ?? "";
        const url = process.env["SUPABASE_URL"];
        const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
        if (!PHOTO_PATH.test(path) || !url || !key) return new Response("Not found", { status: 404 });

        const file = await fetch(`${url.replace(/\/+$/, "")}/storage/v1/object/authenticated/piece-photos/${path}`, {
          headers: { apikey: key },
        });
        if (!file.ok || !file.body) return new Response("Not found", { status: 404 });

        return new Response(file.body, {
          headers: {
            "content-type": file.headers.get("content-type") ?? "image/webp",
            // File names are random and never reused, so a photo can be cached for good.
            "cache-control": "public, max-age=31536000, immutable",
            "x-content-type-options": "nosniff",
          },
        });
      },
    },
  },
});
