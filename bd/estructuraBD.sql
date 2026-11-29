-- =============================================================
--  BurroMarket IPN · Estructura de la base de datos
--  Gestor: MariaDB (XAMPP)  ·  Importar PRIMERO este archivo
--  y después datos.sql
-- =============================================================

-- Los acentos y la ñ se leen en UTF-8
SET NAMES utf8mb4;

DROP DATABASE IF EXISTS burromarket;
CREATE DATABASE burromarket
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE burromarket;

-- -------------------------------------------------------------
--  roles: tipos de usuario (Administrador, Encargado de almacén)
-- -------------------------------------------------------------
CREATE TABLE roles (
  id_rol TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(30)      NOT NULL,
  PRIMARY KEY (id_rol),
  UNIQUE (nombre)
);

-- -------------------------------------------------------------
--  usuarios: cuentas que entran a la zona de administración
-- -------------------------------------------------------------
CREATE TABLE usuarios (
  id_usuario     INT UNSIGNED     NOT NULL AUTO_INCREMENT,
  id_rol         TINYINT UNSIGNED NOT NULL,
  nombre         VARCHAR(80)      NOT NULL,
  correo         VARCHAR(100)     NOT NULL,
  contrasena     VARCHAR(255)     NOT NULL,   -- se guarda con password_hash() de PHP
  activo         BOOLEAN          NOT NULL DEFAULT 1,
  ultimo_acceso  DATETIME         NULL,
  fecha_registro DATETIME         NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_usuario),
  UNIQUE (correo),
  FOREIGN KEY (id_rol) REFERENCES roles (id_rol)
);

-- -------------------------------------------------------------
--  categorias: las cinco categorías de la tienda
-- -------------------------------------------------------------
CREATE TABLE categorias (
  id_categoria TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
  prefijo      CHAR(3)          NOT NULL,     -- PAP, ELE, LAB, ACC, ROP
  nombre       VARCHAR(40)      NOT NULL,
  icono        VARCHAR(100)     NOT NULL,     -- ruta del ícono SVG
  PRIMARY KEY (id_categoria),
  UNIQUE (prefijo),
  UNIQUE (nombre)
);

-- -------------------------------------------------------------
--  productos: catálogo e inventario
-- -------------------------------------------------------------
CREATE TABLE productos (
  codigo              CHAR(6)          NOT NULL,  -- prefijo + 3 dígitos (PAP005)
  id_categoria        TINYINT UNSIGNED NOT NULL,
  nombre              VARCHAR(60)      NOT NULL,
  precio              DECIMAL(9,2)     NOT NULL,
  existencias         INT UNSIGNED     NOT NULL DEFAULT 0,
  descripcion         VARCHAR(200)     NOT NULL,
  imagen              VARCHAR(255)     NULL,      -- ruta del archivo
  activo              BOOLEAN          NOT NULL DEFAULT 1, -- 0 = eliminado
  fecha_registro      DATETIME         NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion DATETIME         NOT NULL DEFAULT CURRENT_TIMESTAMP
                                       ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (codigo),
  FOREIGN KEY (id_categoria) REFERENCES categorias (id_categoria),
  CHECK (precio > 0 AND precio <= 100000),
  CHECK (existencias <= 10000)
);

-- -------------------------------------------------------------
--  ofertas: descuentos de un producto con su vigencia
-- -------------------------------------------------------------
CREATE TABLE ofertas (
  id_oferta    INT UNSIGNED     NOT NULL AUTO_INCREMENT,
  codigo       CHAR(6)          NOT NULL,
  porcentaje   TINYINT UNSIGNED NOT NULL,     -- 20 = 20 %
  fecha_inicio DATE             NOT NULL,
  fecha_fin    DATE             NULL,         -- NULL = sin fecha de fin
  activa       BOOLEAN          NOT NULL DEFAULT 1,
  PRIMARY KEY (id_oferta),
  FOREIGN KEY (codigo) REFERENCES productos (codigo),
  CHECK (porcentaje BETWEEN 1 AND 90)
);

-- -------------------------------------------------------------
--  movimientos: bitácora de cambios en las existencias
-- -------------------------------------------------------------
CREATE TABLE movimientos (
  id_movimiento       INT UNSIGNED NOT NULL AUTO_INCREMENT,
  codigo              CHAR(6)      NOT NULL,
  id_usuario          INT UNSIGNED NOT NULL,
  tipo                ENUM('entrada', 'salida', 'ajuste') NOT NULL,
  cantidad            INT          NOT NULL,  -- piezas que entran, salen o se ajustan
  existencias_despues INT UNSIGNED NOT NULL,  -- existencias que quedaron
  motivo              VARCHAR(150) NULL,
  fecha               DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_movimiento),
  FOREIGN KEY (codigo)     REFERENCES productos (codigo),
  FOREIGN KEY (id_usuario) REFERENCES usuarios (id_usuario)
);
