CREATE DATABASE SistemaDeVentas;
USE SistemaDeVentas;

CREATE TABLE Categoria (
    id_categoria INT AUTO_INCREMENT PRIMARY KEY,
    nombre_categoria VARCHAR(50) NOT NULL
);

CREATE TABLE Vendedores (
    id_vendedor INT AUTO_INCREMENT PRIMARY KEY,
    nombre_vendedor VARCHAR(100) NOT NULL
);

CREATE TABLE Productos (
    id_producto INT AUTO_INCREMENT PRIMARY KEY,
    nombre_producto VARCHAR(100) NOT NULL,
    precio DECIMAL(10, 2) NOT NULL,
    id_categoria INT,
    FOREIGN KEY (id_categoria) REFERENCES Categoria(id_categoria)
);

CREATE TABLE Ventas (
    id_venta INT AUTO_INCREMENT PRIMARY KEY,
    id_vendedor INT,
    id_producto INT,
    fecha_venta DATETIME DEFAULT CURRENT_TIMESTAMP,
    kilos DECIMAL(10, 2) NOT NULL,
    monto_total DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (id_vendedor) REFERENCES Vendedores(id_vendedor),
    FOREIGN KEY (id_producto) REFERENCES Productos(id_producto)
);

-- Carga inicial de datos
INSERT INTO Categoria (nombre_categoria) VALUES ('Frutas'), ('Hortalizas'), ('Verduras');
INSERT INTO Vendedores (nombre_vendedor) VALUES ('Pepito'), ('Carmen'), ('Rosa'), ('Gloria');
INSERT INTO Productos (nombre_producto, precio, id_categoria) VALUES 
('Naranjas', 1.00, 1), ('Melocoton', 2.00, 1), 
('Esparragos', 1.50, 2), ('Pimientos', 0.80, 2),
('Tomates', 1.20, 3), ('Lechugas', 0.90, 3);