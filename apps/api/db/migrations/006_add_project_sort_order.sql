ALTER TABLE projects
ADD COLUMN sort_order integer;
UPDATE projects SET sort_order = id;
ALTER TABLE projects ALTER COLUMN sort_order SET NOT NULL;