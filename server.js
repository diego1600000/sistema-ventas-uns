const http = require('http');
const mysql = require('mysql2');
const fs = require('fs');
const path = require('path');

// Configuración usando los nombres exactos de tus variables en Railway
const pool = mysql.createPool({
    host: process.env.MYSQLHOST,
    user: process.env.MYSQLUSER,
    password: process.env.MYSQLPASSWORD,
    database: process.env.MYSQLDATABASE || process.env.MYSQL_DATABASE,
    port: process.env.MYSQLPORT,
    multipleStatements: true, // Necesario para inyectar todo el SQL de golpe
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

const server = http.createServer((req, res) => {
    // Configuración de CORS para permitir peticiones desde el navegador
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    // --- RUTA MÁGICA PARA CONFIGURAR LA BASE DE DATOS ---
    if (req.method === 'GET' && req.url === '/setup-db') {
        try {
            const sqlPath = path.join(__dirname, 'SistemaDeVentas.sql');
            const sql = fs.readFileSync(sqlPath, 'utf8');
            
            pool.query(sql, (err) => {
                if (err) {
                    res.writeHead(500, { 'Content-Type': 'text/plain' });
                    res.end("Error al configurar la DB: " + err.message);
                } else {
                    res.writeHead(200, { 'Content-Type': 'text/plain' });
                    res.end(" ¡Base de datos configurada exitosamente con los datos de la UNS!");
                }
            });
        } catch (e) {
            res.writeHead(500);
            res.end("Error: No se encontró el archivo SistemaDeVentas.sql");
        }
        return;
    }

    // Servir el frontend (index.html)
    if (req.method === 'GET' && (req.url === '/' || req.url === '/index.html')) {
        fs.readFile(path.join(__dirname, 'index.html'), (err, data) => {
            if (err) {
                res.writeHead(500);
                res.end("Error al cargar el frontend");
            } else {
                res.writeHead(200, { 'Content-Type': 'text/html' });
                res.end(data);
            }
        });
        return;
    }

    // API para registrar ventas
    if (req.method === 'POST' && req.url === '/api/ventas') {
        let body = '';
        req.on('data', chunk => body += chunk.toString());
        req.on('end', () => {
            try {
                const v = JSON.parse(body);
                // Consulta para insertar venta usando subconsultas para obtener los IDs
                const query = `
                    INSERT INTO Ventas (id_vendedor, id_producto, kilos, monto_total)
                    VALUES (
                        (SELECT id_vendedor FROM Vendedores WHERE nombre_vendedor = ? LIMIT 1),
                        (SELECT id_producto FROM Productos WHERE nombre_producto = ? LIMIT 1),
                        ?, ?
                    )`;
                
                pool.query(query, [v.vendedor, v.nombre_producto, v.kilos, v.monto], (err) => {
                    if (err) {
                        res.writeHead(500);
                        res.end(JSON.stringify({ error: err.message }));
                    } else {
                        res.writeHead(201, { 'Content-Type': 'application/json' });
                        res.end(JSON.stringify({ mensaje: '¡Venta registrada con éxito!' }));
                    }
                });
            } catch (e) {
                res.writeHead(400);
                res.end("Datos de venta inválidos");
            }
        });
    }
});

// Railway asigna el puerto automáticamente mediante process.env.PORT
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(` Servidor de Arquitectura corriendo en el puerto ${PORT}`);
});
