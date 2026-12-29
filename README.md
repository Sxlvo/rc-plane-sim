# Simulatore F22S

Simulatore di volo 3D nel browser per aeromodelli radiocomandati, nato per allenarsi prima del primo volo con un ParkTen F22S.

**Gioca:** https://sxlvo.github.io/rc-plane-sim/

- terreno eroso da 2 milioni di gocce, mare a 72 onde, cielo di Rayleigh e Mie, nuvole attraversabili
- 5 aerei, 4 mappe (campo, costa, montagne, deserto), giorno, tramonto e sera
- lezione guidata e tre percorsi a ostacoli a tempo
- volo online con gli amici, fino a 4 piloti, con sfide sui percorsi
- controller PS5, tastiera, comandi a schermo o il telecomando vero dell'F22S con un ricevitore USB

## Volare con un amico

1. Nel menu scrivi il tuo nome e premi **Crea una stanza**.
2. Premi **Copia il link** e mandalo.
3. Chi riceve il link scrive il proprio nome e preme **Entra**.

Chi crea la stanza sceglie mappa, ora, vento e percorso. Se preme un percorso, la sfida parte per tutti dopo il conto alla rovescia.

I browser si collegano fra loro con WebRTC: la posizione degli aerei non passa da un server di gioco. Per trovarsi usano il server pubblico gratuito di [PeerJS](https://peerjs.com), che può essere a volte irraggiungibile. Con il collegamento diretto gli altri piloti possono tecnicamente vedere il tuo indirizzo IP: condividi il link solo con chi conosci. Alcune reti aziendali o mobili bloccano il collegamento.

## File

| File | Contenuto |
| --- | --- |
| `sim.js` | fisica del volo, aerei, percorsi |
| `planes.js` | modelli 3D degli aerei |
| `terra.js` | mappa delle altezze già calcolata e rumore 3D delle nuvole |
| `cinema.js` | cielo, materiali del terreno, mare, aria, nuvole, mosso |
| `scene.js` | mondi, oggetti, effetti, resa finale |
| `audio.js` | suoni generati al volo |
| `net.js` | stanze e collegamento fra piloti |
| `game.js` | comandi, istruttore, interfaccia |

Nessuna compilazione: basta servire la cartella, per esempio con `python3 -m http.server`.

Aggiungi `#tempi` all'indirizzo per vedere quanto costa ogni effetto alla scheda video. Il generatore del terreno è in `strumenti/`.

Librerie incluse in `lib/`, entrambe con licenza MIT: [three.js](https://threejs.org) r128 e [PeerJS](https://github.com/peers/peerjs) 1.5.4.

Peso e misure dell'F22S sono quelli del manuale; motori, stallo e autonomia sono stime. Progetto amatoriale, non collegato al produttore.
