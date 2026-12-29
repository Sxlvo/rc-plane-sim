/* Relay pubblici usati dal multiplayer, in ordine di preferenza. Qui passa solo traffico già cifrato.
   Per usarne uno tuo: aggiungi l'indirizzo wss:// qui e nella riga connect-src della Content-Security-Policy in index.html. */
const CONFIG=Object.freeze({relays:Object.freeze(['wss://broker.hivemq.com:8884/mqtt','wss://broker.emqx.io:8084/mqtt','wss://test.mosquitto.org:8081/mqtt'])});
