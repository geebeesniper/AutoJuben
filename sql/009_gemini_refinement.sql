-- Additive migration; no existing schema or protected file changes.
CREATE TABLE public.gemini_settings (
 id integer PRIMARY KEY CHECK(id=1),
 enabled boolean NOT NULL DEFAULT false,
 model text NOT NULL DEFAULT '' CHECK(length(model)<=120),
 key_ciphertext text,
 system_prompt text NOT NULL DEFAULT 'Refine the customer video brief into a clear production prompt. Preserve intent and language. Add practical subject, scene, camera, lighting and motion details. Return only the refined prompt, without commentary.',
 temperature double precision NOT NULL DEFAULT 0.7 CHECK(temperature BETWEEN 0 AND 2),
 max_output_tokens integer NOT NULL DEFAULT 2048 CHECK(max_output_tokens BETWEEN 128 AND 4096),
 daily_limit integer NOT NULL DEFAULT 100 CHECK(daily_limit BETWEEN 1 AND 1000),
 user_daily_limit integer NOT NULL DEFAULT 10 CHECK(user_daily_limit BETWEEN 1 AND 100),
 updated_at timestamptz NOT NULL DEFAULT now(),
 updated_by uuid REFERENCES public.users(id) ON DELETE SET NULL
);
INSERT INTO public.gemini_settings(id) VALUES(1);
CREATE TABLE public.gemini_usage (
 id uuid PRIMARY KEY,
 actor_id uuid REFERENCES public.users(id) ON DELETE SET NULL,
 kind text NOT NULL CHECK(kind IN ('test','refine')),
 model text NOT NULL,
 status text NOT NULL CHECK(status IN ('started','success','failed')),
 input_tokens integer CHECK(input_tokens>=0),
 output_tokens integer CHECK(output_tokens>=0),
 total_tokens integer CHECK(total_tokens>=0),
 latency_ms integer CHECK(latency_ms>=0),
 error_code text,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX gemini_usage_time_idx ON public.gemini_usage(created_at);
CREATE INDEX gemini_usage_actor_time_idx ON public.gemini_usage(actor_id,created_at);
ALTER TABLE public.gemini_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gemini_usage ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.gemini_settings,public.gemini_usage FROM PUBLIC,anon,authenticated;
