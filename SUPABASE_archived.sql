-- Columna para archivar sugerencias (que no se acumulen en pantalla).
-- Ejecútalo una vez en Supabase → SQL Editor → Run.
ALTER TABLE public.content_items
  ADD COLUMN IF NOT EXISTS archived boolean NOT NULL DEFAULT false;
