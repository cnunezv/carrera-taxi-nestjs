/**
 * Esquema de la base de datos. Cada sentencia se puede ejecutar varias veces sin error,
 * por eso la migración corre en cada arranque.
 */
export const SCHEMA_STATEMENTS: readonly string[] = [
  `CREATE TABLE IF NOT EXISTS usuarios (
     id             CHAR(36)     NOT NULL PRIMARY KEY,
     nombre         VARCHAR(100) NOT NULL,
     email          VARCHAR(150) NOT NULL,
     password_hash  VARCHAR(100) NOT NULL,
     rol            VARCHAR(20)  NOT NULL,
     estado         VARCHAR(20)  NOT NULL,
     creado_en      DATETIME(3)  NOT NULL,
     actualizado_en DATETIME(3)  NOT NULL,
     CONSTRAINT uk_usuarios_email UNIQUE (email),
     CONSTRAINT ck_usuarios_rol CHECK (rol IN ('ADMIN', 'MEMBER', 'REVIEWER')),
     CONSTRAINT ck_usuarios_estado CHECK (estado IN ('ACTIVE', 'PENDING', 'INACTIVE'))
   ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS carreras_taxi (
     id                 CHAR(36)      NOT NULL PRIMARY KEY,
     cliente            VARCHAR(100)  NOT NULL,
     taxi               CHAR(6)       NOT NULL,
     kilometros         DECIMAL(7,2)  NOT NULL,
     barrio_inicio      VARCHAR(100)  NOT NULL,
     barrio_llegada     VARCHAR(100)  NOT NULL,
     cantidad_pasajeros TINYINT       NOT NULL,
     taxista            VARCHAR(100)  NOT NULL,
     precio             DECIMAL(12,2) NOT NULL,
     duracion_minutos   SMALLINT      NOT NULL,
     registrada_por     CHAR(36)      NOT NULL,
     creada_en          DATETIME(3)   NOT NULL,
     actualizada_en     DATETIME(3)   NOT NULL,
     INDEX ix_carreras_registrada_por (registrada_por),
     INDEX ix_carreras_creada_en (creada_en),
     CONSTRAINT fk_carreras_usuario FOREIGN KEY (registrada_por) REFERENCES usuarios (id),
     CONSTRAINT ck_carreras_pasajeros CHECK (cantidad_pasajeros BETWEEN 1 AND 4),
     CONSTRAINT ck_carreras_kilometros CHECK (kilometros > 0),
     CONSTRAINT ck_carreras_precio CHECK (precio > 0),
     CONSTRAINT ck_carreras_duracion CHECK (duracion_minutos > 0)
   ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
];
