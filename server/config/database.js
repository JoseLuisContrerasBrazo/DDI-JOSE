
require("dotenv").config();

const oracledb = require("oracledb");

const dbConfig = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    connectString: process.env.DB_CONNECT_STRING
};

async function getConnection() {
    return await oracledb.getConnection(dbConfig);
}

async function testConnection() {
    let connection;

    try {
        connection = await getConnection();

        const result = await connection.execute(
            "SELECT 'Netherwave conectado a Oracle' AS MENSAJE FROM DUAL"
        );

        console.log(result.rows[0][0]);
    } finally {
        if (connection) {
            await connection.close();
        }
    }
}

module.exports = {
    getConnection,
    testConnection
};
