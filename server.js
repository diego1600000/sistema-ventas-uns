const http = require('http'); 
const mysql = require('mysql2'); 
const fs = require('fs');
const path = require('path');

// Configuración de la conexión a la base de datos [cite: 217-223]
const db = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'SistemaDeVentas',
    port: process.env.DB_PORT || 3306
});

db.connect(err => {
    if (err) {
        console.error('Error conectando a MySQL:', err); 
    } else {
        console.log('Conectado a MySQL'); 
    }
});

const server = http.createServer((req, res) => { 
    // Configuración de cabeceras CORS para permitir la comunicación [cite: 229-231]
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') { // [cite: 232]
        res.writeHead(204);
        res.end();
        return;
    }

    // Ruta para servir el archivo index.html automáticamente
    if (req.method === 'GET' && (req.url === '/' || req.url === '/index.html')) {
        fs.readFile(path.join(__dirname, 'index.html'), (err, data) => {
            if (err) {
                res.writeHead(500);
                res.end("Error interno: No se pudo cargar index.html");
            } else {
                res.writeHead(200, { 'Content-Type': 'text/html' });
                res.end(data);
            }
        });
        return;
    }

    if (req.method === 'POST' && req.url === '/api/ventas') {
        let body = ''; // [cite: 234]
        req.on('data', chunk => body += chunk.toString()); // [cite: 235]
        
        req.on('end', () => { 
            try {
                const v = JSON.parse(body); 
                
                // Consulta SQL corregida para insertar usando los nombres enviados [cite: 239-245]
                const query = `
                    INSERT INTO Ventas (id_vendedor, id_producto, kilos, monto_total)
                    VALUES (
                        (SELECT id_vendedor FROM Vendedores WHERE nombre_vendedor = ?),
                        (SELECT id_producto FROM Productos WHERE nombre_producto = ?),
                        ?, ?
                    )`;

                db.query(query, [v.vendedor, v.nombre_producto, v.kilos, v.monto], (err) => { // [cite: 246]
                    if (err) {
                        console.error(err);
                        res.writeHead(500, { 'Content-Type': 'application/json' });
                        res.end(JSON.stringify({ mensaje: 'Error al insertar en la base de datos' })); // [cite: 254]
                    } else {
                        res.writeHead(201, { 'Content-Type': 'application/json' });
                        res.end(JSON.stringify({ mensaje: '¡Venta guardada en MySQL!' })); // [cite: 257]
                    }
                });
            } catch (error) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ mensaje: 'Error: Datos mal formateados' }));
            }
        });
    }
});
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Servidor Node+MySQL corriendo en puerto ${PORT}`); // [cite: 259]
});