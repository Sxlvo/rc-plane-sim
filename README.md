# RC Plane Sim

A 3D radio-control plane simulator that runs in the browser. It started as a way to practise before the first flight of a real ParkTen F22S.

**Play:** https://sxlvo.github.io/rc-plane-sim/

- 5 planes, 5 maps (air show in a village, airfield, coast, mountains, desert), by day, at sunset and at night
- a guided flying lesson and three timed gate races
- two flight models: Realistic (stalls and spins, gusts, thermals, torque, ground effect, bounces, a battery that fades) and Easy
- explore freely: the plane only loses signal about 1.8 km out, and after landing it recharges, repairs and takes off again from where it is
- guns, health and dogfights with friends, with a minimap and on-screen markers
- a chase camera you can drag and zoom
- an onboard view from inside each plane's cockpit, seen through its own tinted canopy, with working dials
- tight gaps to fly through: barns, a pipe, rock arches, viaducts, open hangars, a bell tower. Collisions follow the real shape of every object, and the full map marks the gaps in orange
- a quiet score for gaps, low passes, close calls, rolls, loops, inverted flight, landings and gates (switch it off in Settings)
- an artificial horizon and a spirit level to keep the wings straight
- a full map with places, friends and gates
- automatic graphics quality that keeps the flight smooth on slower devices
- video recording at a steady 30 frames per second
- online flying with friends, up to 4 pilots, with races
- on-screen sticks, keyboard, PS5 controller, or the real F22S transmitter with a USB receiver
- terrain eroded by 2 million water drops, a 72-wave sea, a Rayleigh and Mie sky, and clouds you can fly through

## Controls

You start on the runway. Press **Esc** at any time for the menu: planes, maps, races, friends, controls and settings.

| Key | Action |
| --- | --- |
| W / S | throttle |
| ↓ / ↑ | climb / dive |
| ← / → | turn |
| Enter | launch, take off again after landing, or try again |
| F | fire the guns (hold) |
| Space | stunt, then an arrow key |
| C | camera |
| + / − / Z | chase camera nearer, farther, reset (or drag and scroll) |
| M | full map |
| N | minimap scale |
| R | restart |
| Esc | menu |

Every key and controller button can be changed in the menu, under **Controls**.

## Fly with a friend

1. Press Esc, open **Friends** and create a room.
2. Copy the invite link and send it.
3. Your friend opens it, types a name and presses **Join**.

The room's creator picks the map, time, wind, flight model and race, and can switch the guns off. Guns are always off in races. Picking a race starts it for everyone after a countdown.

Browsers connect to each other with WebRTC, so plane positions don't go through a game server. They find each other through the free public [PeerJS](https://peerjs.com) server, which can sometimes be unavailable. With a direct connection the other pilots can technically see your IP address, so only share the link with people you know. Some company and mobile networks block direct connections.

## Files

| File | Contents |
| --- | --- |
| `sim.js` | flight physics, planes, courses |
| `planes.js` | 3D plane models |
| `terra.js` | precomputed height map and 3D cloud noise |
| `cinema.js` | sky, terrain materials, sea, air, clouds, motion blur |
| `life.js` | people, trees, houses, stands |
| `scene.js` | worlds, objects, effects, final image |
| `audio.js` | sounds, generated on the fly |
| `net.js` | rooms and pilot-to-pilot connection |
| `game.js` | controls, instructor, interface |

There is no build step: serve the folder, for example with `python3 -m http.server`. Code comments are in Italian.

Add `#perf` to the address to see what each effect costs the graphics card. The terrain generator is in `strumenti/`.

Libraries included in `lib/`, both MIT licensed: [three.js](https://threejs.org) r128 and [PeerJS](https://github.com/peers/peerjs) 1.5.4.

The F22S uses the weight and size from its manual; motor power, stall, spin and battery life are estimates, so the real plane will feel different. This is a hobby project, not connected to the manufacturer.
