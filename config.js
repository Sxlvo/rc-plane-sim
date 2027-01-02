/* Relay pubblici usati dal multiplayer, in ordine di preferenza. Qui passa solo traffico già cifrato.
   Per usarne uno tuo: aggiungi l'indirizzo wss:// qui e nella riga connect-src della Content-Security-Policy in index.html. */
/* rate: pacchetti al secondo che ogni pilota può spedire. I relay pubblici ne accettano 10 per connessione e buttano il resto: si sta sotto.
   Con un relay tuo si può salire, per esempio a 20. */
const CONFIG=Object.freeze({rate:9,relays:Object.freeze(['wss://broker.hivemq.com:8884/mqtt','wss://broker.emqx.io:8084/mqtt'])});
