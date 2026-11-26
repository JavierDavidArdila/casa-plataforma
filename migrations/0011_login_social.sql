-- Ingreso con Google, Facebook y Apple (server/api/auth): proveedor con el que se creó o enlazó la cuenta.
ALTER TABLE usuarios ADD COLUMN proveedor_login TEXT;
ALTER TABLE usuarios ADD COLUMN proveedor_id TEXT;
