-- Contactos de aviso por comisión (editables desde la zona Privado).
-- Ejecútalo una vez en Supabase → SQL Editor → Run.
CREATE TABLE IF NOT EXISTS public.comision_contactos (
  cat_key  text PRIMARY KEY,
  nombre   text NOT NULL DEFAULT '',
  whatsapp text NOT NULL DEFAULT '',
  via      text NOT NULL DEFAULT 'whatsapp'
);
ALTER TABLE public.comision_contactos ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "p_all" ON public.comision_contactos;
CREATE POLICY "p_all" ON public.comision_contactos FOR ALL TO public USING (true) WITH CHECK (true);

INSERT INTO public.comision_contactos (cat_key, nombre, whatsapp, via) VALUES
 ('comite','','','whatsapp'),
 ('com_trafico','','','whatsapp'),
 ('com_lineas','','','whatsapp'),
 ('com_empleo','','','whatsapp'),
 ('cssl','','','whatsapp')
ON CONFLICT (cat_key) DO NOTHING;
