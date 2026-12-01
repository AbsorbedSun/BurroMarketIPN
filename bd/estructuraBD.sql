-- Importar antes de datos.sql
SET NAMES utf8mb4;

DROP DATABASE IF EXISTS burromarket;
CREATE DATABASE burromarket
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE burromarket;

CREATE TABLE roles (
  id_rol TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(30)      NOT NULL,
  PRIMARY KEY (id_rol),
  UNIQUE (nombre)
);

CREATE TABLE usuarios (
  id_usuario     INT UNSIGNED     NOT NULL AUTO_INCREMENT,
  id_rol         TINYINT UNSIGNED NOT NULL,
  nombre         VARCHAR(80)      NOT NULL,
  correo         VARCHAR(100)     NOT NULL,
  contrasena     VARCHAR(255)     NOT NULL,   -- cifrada con password_hash()
  activo         BOOLEAN          NOT NULL DEFAULT 1,
  ultimo_acceso  DATETIME         NULL,
  fecha_registro DATETIME         NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_usuario),
  UNIQUE (correo),
  FOREIGN KEY (id_rol) REFERENCES roles (id_rol)
);

CREATE TABLE categorias (
  id_categoria TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
  prefijo      CHAR(3)          NOT NULL,
  nombre       VARCHAR(40)      NOT NULL,
  icono        VARCHAR(100)     NOT NULL,
  PRIMARY KEY (id_categoria),
  UNIQUE (prefijo),
  UNIQUE (nombre)
);

CREATE TABLE productos (
  codigo              CHAR(6)          NOT NULL,
  id_categoria        TINYINT UNSIGNED NOT NULL,
  nombre              VARCHAR(60)      NOT NULL,
  precio              DECIMAL(9,2)     NOT NULL,
  existencias         INT UNSIGNED     NOT NULL DEFAULT 0,
  descripcion         VARCHAR(200)     NOT NULL,
  imagen              VARCHAR(255)     NULL,
  activo              BOOLEAN          NOT NULL DEFAULT 1,
  fecha_registro      DATETIME         NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion DATETIME         NOT NULL DEFAULT CURRENT_TIMESTAMP
                                       ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (codigo),
  FOREIGN KEY (id_categoria) REFERENCES categorias (id_categoria),
  CHECK (precio > 0 AND precio <= 100000),
  CHECK (existencias <= 10000)
);

CREATE TABLE ofertas (
  id_oferta    INT UNSIGNED     NOT NULL AUTO_INCREMENT,
  codigo       CHAR(6)          NOT NULL,
  porcentaje   TINYINT UNSIGNED NOT NULL,
  fecha_inicio DATE             NOT NULL,
  fecha_fin    DATE             NULL,         -- NULL = sin fecha de fin
  activa       BOOLEAN          NOT NULL DEFAULT 1,
  PRIMARY KEY (id_oferta),
  FOREIGN KEY (codigo) REFERENCES productos (codigo),
  CHECK (porcentaje BETWEEN 1 AND 90)
);

CREATE TABLE movimientos (
  id_movimiento       INT UNSIGNED NOT NULL AUTO_INCREMENT,
  codigo              CHAR(6)      NOT NULL,
  id_usuario          INT UNSIGNED NOT NULL,
  tipo                ENUM('entrada', 'salida', 'ajuste') NOT NULL,
  cantidad            INT          NOT NULL,
  existencias_despues INT UNSIGNED NOT NULL,
  motivo              VARCHAR(150) NULL,
  fecha               DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_movimiento),
  FOREIGN KEY (codigo)     REFERENCES productos (codigo),
  FOREIGN KEY (id_usuario) REFERENCES usuarios (id_usuario)
);
