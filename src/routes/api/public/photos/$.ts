import { createFileRoute } from "@tanstack/react-router";

// Serves the piece photos the admin uploaded. They are public shop pictures, nothing private:
// the handler only ever reads one image file from the photo bucket, by its exact name.
const PHOTO_PATH = /^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(webp|png|jpg)$/;

export const Route = createFileRoute("/api/public/photos/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const path = params._splat ?? "";
        if (!PHOTO_PATH.test(path)) return new Response("Not found", { status: 404 });

        // The photo files themselves are closed to visitors: only this handler reads them, one exact file at a time.
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: file, error } = await supabaseAdmin.storage.from("piece-photos").download(path);
        if (error || !file) return new Response("Not found", { status: 404 });

        return new Response(file, {
          headers: {
            "content-type": file.type || "image/webp",
            // File names are random and never reused, so a photo can be cached for good.
            "cache-control": "public, max-age=31536000, immutable",
            "x-content-type-options": "nosniff",
          },
        });
      },
    },
  },
});
