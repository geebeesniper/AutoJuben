CREATE TABLE public.ark_video_settings (
 id integer PRIMARY KEY CHECK(id=1),selected boolean NOT NULL DEFAULT false,
 model text NOT NULL DEFAULT '' CHECK(length(model)<=80),key_ciphertext text,
 tested_at timestamptz,updated_at timestamptz NOT NULL DEFAULT now(),
 updated_by uuid REFERENCES public.users(id) ON DELETE SET NULL
);
INSERT INTO public.ark_video_settings(id) VALUES(1);
ALTER TABLE public.ark_video_settings ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.ark_video_settings FROM PUBLIC,anon,authenticated;
ALTER TABLE public.video_jobs ADD COLUMN video_provider text NOT NULL DEFAULT '151' CHECK(video_provider IN ('151','ark'));
CREATE INDEX video_jobs_provider_active_idx ON public.video_jobs(video_provider,status) WHERE status IN ('queued','submitting','pending','polling','submission_unknown');
