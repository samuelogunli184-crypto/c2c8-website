CREATE TABLE IF NOT EXISTS public.project_categories (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 80),
    created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS project_categories_name_unique
    ON public.project_categories (lower(trim(name)));

ALTER TABLE public.project_categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Project categories are public" ON public.project_categories;
CREATE POLICY "Project categories are public"
    ON public.project_categories
    FOR SELECT
    TO anon, authenticated
    USING (true);

DROP POLICY IF EXISTS "Owners can create project categories" ON public.project_categories;
CREATE POLICY "Owners can create project categories"
    ON public.project_categories
    FOR INSERT
    TO authenticated
    WITH CHECK (public.is_c2c8_owner());

INSERT INTO public.project_categories (name)
SELECT DISTINCT trim(category)
FROM public.content_items
WHERE category IS NOT NULL
  AND show_in_portfolio IS TRUE
  AND show_in_library IS FALSE
  AND length(trim(category)) BETWEEN 1 AND 80
ON CONFLICT DO NOTHING;
