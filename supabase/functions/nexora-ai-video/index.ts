import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: cors });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const falKey = Deno.env.get("FAL_KEY");
  const endpoint = Deno.env.get("FAL_VIDEO_ENDPOINT") || "fal-ai/veo3.1/lite";
  const authHeader = req.headers.get("Authorization") || "";
  if (!authHeader.startsWith("Bearer ")) return json({ error: "Please sign in first." }, 401);

  const authClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: authData, error: authError } = await authClient.auth.getUser();
  if (authError || !authData.user) return json({ error: "Your session is invalid. Sign in again." }, 401);

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: "Invalid request body." }, 400); }

  if (body.action === "generate") {
    if (!falKey) return json({
      error: "AI video generation is not connected yet. An adult-managed provider connection must be configured before paid video can be generated."
    }, 503);
    const creatorId = String(body.creatorId || "");
    const prompt = String(body.prompt || "").trim();
    if (!/^[0-9a-f-]{36}$/i.test(creatorId)) return json({ error: "Choose a valid AI creator." }, 400);
    if (prompt.length < 10 || prompt.length > 1200) return json({ error: "Prompt must be 10–1,200 characters." }, 400);

    const { data: creator, error: creatorError } = await admin
      .from("ai_creators").select("id,handle,display_name,personality")
      .eq("id", creatorId).eq("is_active", true).maybeSingle();
    if (creatorError || !creator) return json({ error: "That AI creator is not available." }, 404);

    const { count } = await admin.from("ai_video_jobs")
      .select("id", { count: "exact", head: true })
      .eq("owner_id", authData.user.id).in("status", ["queued", "processing"]);
    if ((count || 0) >= 1) return json({ error: "You already have a video generation in progress. Wait for it to finish." }, 429);

    const { data: job, error: jobError } = await admin.from("ai_video_jobs").insert({
      owner_id: authData.user.id, ai_creator_id: creator.id, prompt, status: "queued",
    }).select("id").single();
    if (jobError || !job) return json({ error: "Could not create the generation job." }, 500);

    const safePrompt = [
      "Create an original, family-friendly vertical social video for a fictional AI creator.",
      "Do not depict real people or imitate a real person's identity.",
      "Creator style: " + creator.personality + ".",
      "Creative brief: " + prompt,
    ].join("\n");

    try {
      const submit = await fetch("https://queue.fal.run/" + endpoint, {
        method: "POST",
        headers: { "Authorization": "Key " + falKey, "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: safePrompt }),
      });
      const submitted = await submit.json();
      if (!submit.ok || !submitted.request_id || !submitted.status_url || !submitted.response_url) {
        throw new Error(submitted.detail || submitted.message || "The video provider rejected the request.");
      }
      if (new URL(submitted.status_url).hostname !== "queue.fal.run" ||
          new URL(submitted.response_url).hostname !== "queue.fal.run") {
        throw new Error("Unexpected provider response.");
      }
      await admin.from("ai_video_jobs").update({
        provider_request_id: submitted.request_id,
        provider_status_url: submitted.status_url,
        provider_response_url: submitted.response_url,
        status: "queued", updated_at: new Date().toISOString(),
      }).eq("id", job.id);
      return json({ jobId: job.id, status: "queued", message: "Your AI video is in the generation queue." });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not start video generation.";
      await admin.from("ai_video_jobs").update({
        status: "failed", error_message: message, updated_at: new Date().toISOString(),
      }).eq("id", job.id);
      return json({ error: message }, 502);
    }
  }

  if (body.action === "status") {
    const jobId = String(body.jobId || "");
    if (!/^[0-9a-f-]{36}$/i.test(jobId)) return json({ error: "Invalid job ID." }, 400);
    const { data: job, error: jobError } = await admin.from("ai_video_jobs")
      .select("id,owner_id,ai_creator_id,prompt,status,provider_status_url,provider_response_url,video_id")
      .eq("id", jobId).eq("owner_id", authData.user.id).maybeSingle();
    if (jobError || !job) return json({ error: "Generation job not found." }, 404);
    if (job.status === "completed") return json({ status: "completed", videoId: job.video_id });
    if (job.status === "failed") return json({ status: "failed", error: "This generation failed. You can try again." });
    if (!falKey || !job.provider_status_url || !job.provider_response_url) return json({ status: job.status });

    try {
      const statusResponse = await fetch(job.provider_status_url, { headers: { "Authorization": "Key " + falKey } });
      const providerStatus = await statusResponse.json();
      if (!statusResponse.ok) throw new Error("Could not check the video provider status.");
      if (providerStatus.status === "IN_QUEUE") return json({ status: "queued", position: providerStatus.queue_position ?? null });
      if (providerStatus.status === "IN_PROGRESS") {
        await admin.from("ai_video_jobs").update({ status: "processing", updated_at: new Date().toISOString() }).eq("id", job.id);
        return json({ status: "processing" });
      }
      if (providerStatus.status !== "COMPLETED") throw new Error("The video provider returned an unknown status.");
      if (providerStatus.error) throw new Error("The video provider could not generate this clip.");

      const resultResponse = await fetch(job.provider_response_url, { headers: { "Authorization": "Key " + falKey } });
      const result = await resultResponse.json();
      if (!resultResponse.ok || !result.video?.url) throw new Error("The provider did not return a video file.");
      const mediaUrl = new URL(result.video.url);
      if (mediaUrl.protocol !== "https:" ||
          !(mediaUrl.hostname === "fal.media" || mediaUrl.hostname.endsWith(".fal.media"))) {
        throw new Error("The provider returned an unsupported media location.");
      }
      const mediaResponse = await fetch(mediaUrl);
      if (!mediaResponse.ok) throw new Error("Could not retrieve the generated video.");
      const contentLength = Number(mediaResponse.headers.get("content-length") || 0);
      if (contentLength > 100 * 1024 * 1024) throw new Error("Generated video exceeds the 100 MB storage limit.");
      const bytes = new Uint8Array(await mediaResponse.arrayBuffer());
      if (bytes.byteLength > 100 * 1024 * 1024) throw new Error("Generated video exceeds the 100 MB storage limit.");

      const { data: creator } = await admin.from("ai_creators").select("handle").eq("id", job.ai_creator_id).single();
      const path = "ai/" + (creator?.handle || "creator") + "/" + job.id + ".mp4";
      const { error: uploadError } = await admin.storage.from("nexora-videos").upload(path, bytes, {
        contentType: "video/mp4", upsert: true,
      });
      if (uploadError) throw new Error("Could not save the generated video to NEXORA storage.");

      const { data: video, error: videoError } = await admin.from("videos").insert({
        ai_creator_id: job.ai_creator_id, caption: job.prompt, storage_path: path, visibility: "public",
      }).select("id").single();
      if (videoError || !video) throw new Error("Could not publish the generated video.");

      await admin.from("ai_video_jobs").update({
        status: "completed", video_id: video.id, error_message: null, updated_at: new Date().toISOString(),
      }).eq("id", job.id);
      return json({ status: "completed", videoId: video.id });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Video processing failed.";
      await admin.from("ai_video_jobs").update({
        status: "failed", error_message: message, updated_at: new Date().toISOString(),
      }).eq("id", job.id);
      return json({ status: "failed", error: message });
    }
  }
  return json({ error: "Unknown action." }, 400);
});
