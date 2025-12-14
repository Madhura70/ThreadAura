const { Client } = require('pg');

const client = new Client({
    connectionString: 'postgresql://user:password@127.0.0.1:5433/threadaura',
});

client.connect()
    .then(() => {
        console.log('Connected successfully');
        return client.end();
    })
    .catch(err => {
        console.error('Connection error', err);
        process.exit(1);
    });
