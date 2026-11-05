DROP POLICY IF EXISTS "Owners can delete project categories" ON public.project_categories;
CREATE POLICY "Owners can delete project categories"
    ON public.project_categories
    FOR DELETE
    TO authenticated
    USING (public.is_c2c8_owner());

ALTER TABLE public.project_categories REPLICA IDENTITY FULL;

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime')
       AND NOT EXISTS (
           SELECT 1
           FROM pg_publication_tables
           WHERE pubname = 'supabase_realtime'
             AND schemaname = 'public'
             AND tablename = 'project_categories'
       ) THEN
        EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.project_categories';
    END IF;
END
$$;
