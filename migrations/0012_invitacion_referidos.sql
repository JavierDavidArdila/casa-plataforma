-- Invitación por correo a los referidos (pedido del cliente, 18 dic 2026).
-- invitado_en: cuándo se le envió el correo de invitación (NULL = aún no).
-- invitacion_error: último error de envío, para verlo en /admin.
ALTER TABLE referidos ADD COLUMN invitado_en TEXT;
ALTER TABLE referidos ADD COLUMN invitacion_error TEXT;
