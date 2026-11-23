require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const {verificarConexionDB} = require('./config/db.js');

var app = express();

const allowedOrigins = process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',').map(origin => origin.trim()) : [];

const corsOptions = {
    origin: (origin, callback) => {
        //permite ver peticiones sin origin como postman, curl, cliente y net desktop

        if(!origin) return callback(null, true);
        if(allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }
        return callback(new Error('Origen no permitido de CORS'));
    }
};

//middlewares
app.use(express.json());
app.use(cors(corsOptions));
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

//rutas
app.use('/api/catalogo', require('./routes/catalogo.route.js'));
app.use('/api/tienda', require('./routes/tienda.route.js'));
app.use('/api/producto', require('./routes/producto.route.js'));

//settings
app.set('port', process.env.PORT || 3000);

//inicio del servidor
const iniciarServidor = async () => {
    try {
        await verificarConexionDB();
        app.listen(app.get('port'), () => {
            console.log('Servodpr iniciado en el puerto', app.get('port'));
        });
    } catch (error) {
        console.error('No se pudo iniciar el servidor por error de base de datos:', error.message);
        process.exit(1);
    }
};

iniciarServidor();