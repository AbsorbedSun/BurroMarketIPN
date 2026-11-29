-- =============================================================
--  BurroMarket IPN · Datos iniciales
--  Importar DESPUÉS de estructuraBD.sql. Se puede volver a importar:
--  primero borra los datos que haya y luego los inserta de nuevo.
-- =============================================================

-- Los acentos y la ñ se leen en UTF-8
SET NAMES utf8mb4;

USE burromarket;

-- Se borra en orden inverso para no romper las llaves foráneas
DELETE FROM movimientos;
DELETE FROM ofertas;
DELETE FROM productos;
DELETE FROM categorias;
DELETE FROM usuarios;
DELETE FROM roles;

ALTER TABLE movimientos AUTO_INCREMENT = 1;
ALTER TABLE ofertas     AUTO_INCREMENT = 1;
ALTER TABLE categorias  AUTO_INCREMENT = 1;
ALTER TABLE usuarios    AUTO_INCREMENT = 1;
ALTER TABLE roles       AUTO_INCREMENT = 1;

-- -------------------------------------------------------------
--  Roles
-- -------------------------------------------------------------
INSERT INTO roles (id_rol, nombre) VALUES
  (1, 'Administrador'),
  (2, 'Encargado de almacén');

-- -------------------------------------------------------------
--  Usuarios
--    admin@escom.ipn.mx    / admin123
-- -------------------------------------------------------------
INSERT INTO usuarios (id_usuario, id_rol, nombre, correo, contrasena) VALUES
  (1, 1, 'Administrador',        'admin@escom.ipn.mx',   '$2y$10$ptG2OSjgZUb2lDNQsjUua.O0Aye8aPsrTyXchONoqJAIlmvkvv3j6');

-- -------------------------------------------------------------
--  Categorías
-- -------------------------------------------------------------
INSERT INTO categorias (id_categoria, prefijo, nombre, icono) VALUES
  (1, 'PAP', 'Papelería y dibujo',     'img/iconos/pencil.svg'),
  (2, 'ELE', 'Electrónica y cómputo',  'img/iconos/microchip.svg'),
  (3, 'LAB', 'Laboratorio y taller',   'img/iconos/flask.svg'),
  (4, 'ACC', 'Accesorios y souvenirs', 'img/iconos/mug-hot.svg'),
  (5, 'ROP', 'Ropa institucional',     'img/iconos/shirt.svg');

-- -------------------------------------------------------------
--  Productos (18)
--  Las imágenes son archivos de la carpeta img/productos/
-- -------------------------------------------------------------
INSERT INTO productos (codigo, id_categoria, nombre, precio, existencias, descripcion, imagen) VALUES
  ('PAP001', 1, 'Cuaderno profesional cuadro grande',    55.00, 40, 'Cuaderno profesional de 100 hojas con cuadro grande, pasta dura.', 'img/productos/PAP001.png'),
  ('PAP002', 1, 'Juego de escuadras y regla',            60.00, 25, 'Juego de dos escuadras y una regla de 30 cm para dibujo técnico.', 'img/productos/PAP002.png'),
  ('PAP003', 1, 'Set de plumas y marcatextos',           70.00,  3, 'Paquete con plumas de colores y marcatextos para estudiar.', 'img/productos/PAP003.png'),
  ('PAP004', 1, 'Carpeta institucional de argollas',     85.00, 18, 'Carpeta de tres argollas con el escudo del IPN y tamaño carta.', 'img/productos/PAP004.png'),
  ('ELE001', 2, 'Calculadora científica',               320.00,  5, 'Calculadora científica con más de 200 funciones, permitida en exámenes.', 'img/productos/ELE001.png'),
  ('ELE002', 2, 'Memoria USB tipo C',                   150.00, 30, 'Memoria USB de 64 GB con conector tipo C y tipo A.', 'img/productos/ELE002.png'),
  ('ELE003', 2, 'Kit Arduino Uno con cables',           520.00,  6, 'Kit con placa Arduino Uno, protoboard, cables y componentes básicos.', 'img/productos/ELE003.png'),
  ('LAB001', 3, 'Bata de laboratorio blanca',           230.00,  2, 'Bata blanca de algodón con botones, obligatoria en los laboratorios.', 'img/productos/LAB001.png'),
  ('LAB002', 3, 'Lentes de seguridad',                   95.00, 22, 'Lentes de seguridad transparentes con protección lateral.', 'img/productos/LAB002.png'),
  ('LAB003', 3, 'Multímetro digital',                   350.00,  9, 'Multímetro digital para medir voltaje, corriente y resistencia.', 'img/productos/LAB003.png'),
  ('LAB004', 3, 'Kit de herramientas para electrónica', 260.00, 15, 'Pinzas, desarmadores y cautín básico para prácticas de electrónica.', 'img/productos/LAB004.png'),
  ('ACC001', 4, 'Termo guinda con logo',                190.00, 11, 'Termo de acero inoxidable de 600 ml con el logo del IPN.', 'img/productos/ACC001.png'),
  ('ACC002', 4, 'Mochila institucional',                480.00,  7, 'Mochila resistente con compartimento acolchonado para laptop.', 'img/productos/ACC002.png'),
  ('ACC003', 4, 'Llavero escudo IPN',                    35.00, 50, 'Llavero metálico con el escudo del Instituto Politécnico Nacional.', 'img/productos/ACC003.png'),
  ('ROP001', 5, 'Sudadera guinda con capucha',          420.00, 12, 'Sudadera guinda con capucha y bolsa frontal, ideal para los días fríos en el campus.', 'img/productos/ROP001.png'),
  ('ROP002', 5, 'Playera polo institucional',           250.00, 20, 'Playera polo de algodón con el escudo del IPN bordado en el pecho.', 'img/productos/ROP002.png'),
  ('ROP003', 5, 'Gorra bordada IPN',                    140.00,  4, 'Gorra ajustable con el escudo del IPN bordado al frente.', 'img/productos/ROP003.png'),
  ('ROP004', 5, 'Chamarra deportiva guinda',            580.00,  8, 'Chamarra deportiva ligera con cierre completo y detalles en blanco.', 'img/productos/ROP004.png');

-- -------------------------------------------------------------
--  Ofertas vigentes (5)
-- -------------------------------------------------------------
INSERT INTO ofertas (codigo, porcentaje, fecha_inicio, fecha_fin) VALUES
  ('LAB001', 20, '2026-11-01', '2027-02-28'),
  ('ELE001', 15, '2026-11-01', '2027-02-28'),
  ('ROP001', 10, '2026-11-01', '2027-02-28'),
  ('ELE003', 10, '2026-11-01', '2027-02-28'),
  ('ACC002', 10, '2026-11-01', '2027-02-28');

-- -------------------------------------------------------------
--  Movimientos: la carga inicial de cada producto queda en la
--  bitácora como una entrada hecha por el administrador
-- -------------------------------------------------------------
INSERT INTO movimientos (codigo, id_usuario, tipo, cantidad, existencias_despues, motivo, fecha) VALUES
  ('PAP001', 1, 'entrada', 40, 40, 'Inventario inicial', '2026-11-01 09:00:00'),
  ('PAP002', 1, 'entrada', 25, 25, 'Inventario inicial', '2026-11-01 09:00:00'),
  ('PAP003', 1, 'entrada',  3,  3, 'Inventario inicial', '2026-11-01 09:00:00'),
  ('PAP004', 1, 'entrada', 18, 18, 'Inventario inicial', '2026-11-01 09:00:00'),
  ('ELE001', 1, 'entrada',  5,  5, 'Inventario inicial', '2026-11-01 09:00:00'),
  ('ELE002', 1, 'entrada', 30, 30, 'Inventario inicial', '2026-11-01 09:00:00'),
  ('ELE003', 1, 'entrada',  6,  6, 'Inventario inicial', '2026-11-01 09:00:00'),
  ('LAB001', 1, 'entrada',  2,  2, 'Inventario inicial', '2026-11-01 09:00:00'),
  ('LAB002', 1, 'entrada', 22, 22, 'Inventario inicial', '2026-11-01 09:00:00'),
  ('LAB003', 1, 'entrada',  9,  9, 'Inventario inicial', '2026-11-01 09:00:00'),
  ('LAB004', 1, 'entrada', 15, 15, 'Inventario inicial', '2026-11-01 09:00:00'),
  ('ACC001', 1, 'entrada', 11, 11, 'Inventario inicial', '2026-11-01 09:00:00'),
  ('ACC002', 1, 'entrada',  7,  7, 'Inventario inicial', '2026-11-01 09:00:00'),
  ('ACC003', 1, 'entrada', 50, 50, 'Inventario inicial', '2026-11-01 09:00:00'),
  ('ROP001', 1, 'entrada', 12, 12, 'Inventario inicial', '2026-11-01 09:00:00'),
  ('ROP002', 1, 'entrada', 20, 20, 'Inventario inicial', '2026-11-01 09:00:00'),
  ('ROP003', 1, 'entrada',  4,  4, 'Inventario inicial', '2026-11-01 09:00:00'),
  ('ROP004', 1, 'entrada',  8,  8, 'Inventario inicial', '2026-11-01 09:00:00');
