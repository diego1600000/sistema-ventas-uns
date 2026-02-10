const http = require('http');
const mysql = require('mysql2');
const fs = require('fs');
const path = require('path');

// Configuración con variables de entorno de Railway 
const db = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'SistemaDeVentas',
    port: process.env.DB_PORT || 3306,
    multipleStatements: true // <--- PERMITE CARGAR TODO EL SQL DE GOLPE
});

db.connect(err => {
    if (err) console.error(' Error DB:', err);
    else console.log(' Conexión lista');
});

const server = http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

    // --- RUTA MÁGICA PARA CONFIGURAR LA BASE DE DATOS ---
    if (req.method === 'GET' && req.url === '/setup-db') {
        try {
            const sql = fs.readFileSync(path.join(__dirname, 'SistemaDeVentas.sql'), 'utf8');
            db.query(sql, (err) => {
                if (err) {
                    res.writeHead(500);
                    res.end("Error al configurar: " + err.message);
                } else {
                    res.writeHead(200);
                    res.end("🚀 ¡Base de datos configurada exitosamente en la nube!");
                }
            });
        } catch (e) {
            res.writeHead(500);
            res.end("Error leyendo el archivo SQL");
        }
        return;
    }

    // Servir el frontend [cite: 81-82]
    if (req.method === 'GET' && (req.url === '/' || req.url === '/index.html')) {
        fs.readFile(path.join(__dirname, 'index.html'), (err, data) => {
            if (err) { res.writeHead(500); res.end("Error index"); }
            else { res.writeHead(200, { 'Content-Type': 'text/html' }); res.end(data); }
        });
        return;
    }

    // Registrar ventas [cite: 175, 190]
    if (req.method === 'POST' && req.url === '/api/ventas') {
        let body = '';
        req.on('data', chunk => body += chunk.toString());
        req.on('end', () => {
            const v = JSON.parse(body);
            const query = `INSERT INTO Ventas (id_vendedor, id_producto, kilos, monto_total)
                VALUES ((SELECT id_vendedor FROM Vendedores WHERE nombre_vendedor = ?),
                        (SELECT id_producto FROM Productos WHERE nombre_producto = ?), ?, ?)`;
            db.query(query, [v.vendedor, v.nombre_producto, v.kilos, v.monto], (err) => {
                if (err) { res.writeHead(500); res.end("Error SQL"); }
                else { res.writeHead(201); res.end(JSON.stringify({ mensaje: '¡Venta guardada!' })); }
            });
        });
    }
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Puerto ${PORT}`));
