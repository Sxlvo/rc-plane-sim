# Skyfair

![Skyfair](cover.jpg)

A 3D radio-control plane simulator that runs in the browser. It started as a way to practise before the first flight of a real ParkTen F22S.

**Play:** https://sxlvo.github.io/rc-plane-sim/

- 9 planes, among them a Cessna 172 Skyhawk, a Piper J-3 Cub, an Extra 300 and a P-51D Mustang; one dense air show to fly over, by day, at sunset and at night: a fenced airfield with hangars, taxiways and a control tower, a town with a square, shops and traffic, a fairground and a circus, a double-track railway, a castle, a farm, a lake with a campsite and a stadium
- a guided flying lesson
- English and Italian, chosen from your browser and switchable at any time
- two flight models: Realistic (stalls and spins, gusts, thermals, torque, ground effect, bounces, a battery that fades) and Easy
- explore freely: the plane only loses signal about 1.4 km out, and after landing it recharges, repairs and takes off again from where it is
- guns that overheat instead of running out, health and dogfights with friends, with a minimap and on-screen markers. Planes can also collide: a brush pushes both off course, a hard hit brings both down
- a different set of weapons on every plane, from one to four homing missiles, reloaded only by shooting someone down. Missiles have a real turn limit, so a hard turn makes them miss, and you can also shoot them down with the gun (no aim assist there). No restarting while you are in combat or have a missile on your tail
- crashes with real debris that bounces, burns, smokes and stays on the ground; fall in the lake and the plane sinks
- a boost with a 2.5-second reserve that also eats battery: afterburners on the F22S, flaming exhausts on the propeller planes
- a chase camera you can drag and zoom
- an onboard view from inside each plane's cockpit, seen through its own tinted canopy. All nine cockpits are different: three screens and a head-up display in the F-22S, a round radar and a drum score counter in the Mustang, a varnished wood panel in the Trainer, a six-pack in the Cessna, five ivory dials in the Cub, a G meter in the aerobatic planes, a pod with a big variometer in the glider. Warning lights are tied to the flight: 3D/6G, boost, stall, battery, missile lock, incoming missile, guns, landing gear. The gauges on screen disappear; only the gun sight and the arrows to other pilots stay on screen
- a road network that makes sense: a ring road with four roundabouts links every place, with side streets, pavements, crossings, traffic lights and dirt tracks up to the castle and the farm. Cars slow down in bends, stop at red lights and are in the same spot for everyone in a room
- a working railway: 1.6 km of double track with a viaduct, three stations linked to the roads, lit tunnels under the castle hill and the mountain, and five trains running to a timetable that is the same for everyone in a room: three passenger trains, each with two open and two closed carriages whose sliding doors open only while standing at a platform, and two freight trains with containers, logs, tankers and flat wagons. Passengers wait on the platform, board, ride and get off at the next station. You can land on the rails or on a moving train, ride on its roof through the tunnels, and fly through the open carriages: roofs, floors and posts are solid
- landmarks to fly around and through: an arched aqueduct, a panoramic tower, an observatory, an arena and a building site with a turning crane
- a football match that is really played: two teams of eight with goalkeepers and a referee, passes, crosses, shots, saves, three different goals, celebrations, and a scoreboard with a running clock and a live score, the same for every pilot
- modelled nature: oaks, cypresses, firs, umbrella pines, fruit trees and birches with real branches and full crowns, more than five thousand of them up into the hills, all solid and all drawn as 3D models until far away, a vegetable garden with cabbages, tomatoes, pumpkins and corn, lavender, tulips, sunflowers, wheat, a vineyard, flower beds and wild meadows
- tight gaps to fly through: barns, a pipe, a viaduct, open hangars, a bell tower, a castle gate, the fairground arch, football goals. Collisions follow the real shape of every object, and the full map marks the gaps in orange
- two dozen hot-air balloons, most of them drifting all over the area, plus a blimp, flying rings and tethered balloons to weave through. Everything that moves follows one shared show clock, so all pilots in a room see it in the same place
- a score with combos for gaps, low passes, close calls, rolls, loops, inverted flight and landings (switch it off in Settings)
- one flight panel with airspeed, attitude, altitude, heading and climb, and a digital one with health, boost, throttle, battery and weapons
- you hear the other planes fly by, with stereo and Doppler
- if a plane you hit crashes within 10 seconds, the kill is yours
- a scoreboard and kill feed, with score and combo on the cockpit screen, and an optional FPS and ping readout
- a full map with places and friends
- automatic graphics quality that keeps the flight smooth on slower devices, plus a Lightest mode without 3D clouds and effects for old computers and a render distance setting (near, medium, far, maximum) that never changes what you can hit
- record what you see straight to an MP4, at 30, 60 or native fps, while the game keeps its own frame rate
- or record the flight without losing a single frame: only the telemetry is stored, then a drone cameraman (flown by you or automatic) films it again from outside and exports an MP4
- online flying with friends, up to 6 pilots, through an encrypted relay that never shows anyone your IP address
- settings kept in your browser, with export to and import from a file
- a video mode (H) that hides everything on screen for clean clips
- on-screen sticks, keyboard, PS5 controller with vibration and adaptive triggers, or the real F22S transmitter with a USB receiver
- terrain eroded by 2 million water drops, a Rayleigh and Mie sky, and volumetric clouds you can fly through all over the map (none, few, medium or many, in Settings)

## Controls

Press **Esc** at any time for the menu: planes, time and weather, multiplayer, lesson and settings.

| Keyboard | Controller | Action |
| --- | --- | --- |
| W / S | left stick up / down | throttle |
| A / D | left stick sideways | swing the nose |
| arrows | right stick | climb, dive and turn |
| Enter | ✕ on the ground | launch, take off again after landing, or try again |
| Space | ✕ in flight | ACRO: then a direction for an automatic roll or loop. It works from 6G and 3D and returns to the same mode |
| G | △ | 3D or 6G |
| F | R2 | fire the guns (hold) |
| E | L2 (or R3) | fire a missile once locked on |
| Left Shift | L1 | boost (hold) |
| C | R1 | camera |
| M | touchpad | full map |
| R | ○ | restart (not while in combat) |
| I / K, J / L | D-pad | trim |
| F9 | Create / Share | record: then ✕ or 1 for the screen, □ or 2 for the drone. Press again to stop |
| H | | hide or show everything on screen (video mode) |
| + / − / Z | | chase camera nearer, farther, reset (or drag and scroll) |
| N | | minimap scale |
| X | L3 | cut the throttle |
| Esc | Options | menu |

□ is free on purpose (it only picks the drone while the recording choice is open). Every key and controller button can be changed under **Settings**, **Controls**, along with stick sensitivity and dead zone.

### Weapons

There is no ammunition to count: every shot heats the gun, and it cools by itself as soon as you stop. At 100% it locks until the heat drops to 30%.

| Plane | Gun | Continuous fire | Cool-down | Missiles | Lock-on |
| --- | --- | --- | --- | --- | --- |
| F-22S | very fast, light rounds | 6 s | 2.2 s | 4 | 0.75 s |
| P-51D Mustang | heavy, deadly in short bursts | 6.6 s | 2.8 s | 2 | 1.3 s |
| Flying wing | light and fast | 4.4 s | 2.7 s | 2 | 0.55 s |
| Acro 50 | medium | 3.2 s | 2.9 s | 1 | 1 s |
| Extra 300 | quick bursts | 2.9 s | 2.6 s | 1 | 0.85 s |
| Trainer 40 | balanced | 4.8 s | 3.4 s | 2 | 1.05 s |
| Cessna 172 | balanced, defensive | 5.2 s | 3.8 s | 3 | 1.2 s |
| Piper Cub | steady, long bursts | 5.6 s | 4.6 s | 2 | 1.15 s |
| Glider S-18 | few, very accurate heavy rounds | 3.9 s | 3.2 s | 2 | 0.95 s |

### Vibration and adaptive triggers

Any controller with two motors vibrates where the browser supports it: gunfire at the real rate of each plane, overheating, missiles, boost, the edge of a stall, landings and hits. It can be switched off in **Settings**, **Controls**.

On a computer with Chrome or Edge, **Connect DualSense** in the same place talks to a PS5 controller by USB or Bluetooth through WebHID: R2 pulses with the gun and locks while it is overheated, L2 clicks when a missile can go, and the light bar is blue in 6G, purple in 3D, orange in ACRO, green on lock and flashing red with a missile on your tail or an empty battery. Other browsers simply do not offer it.

## Record, film, export

**F9** or **Create** opens a small choice at the edge of the screen for four seconds, without pausing: **Screen** (✕ or 1) or **Drone** (□ or 2). While it is open those buttons do nothing else, so ✕ cannot launch or start ACRO. Press **F9** or **Create** again to stop. Only one recording runs at a time, and both can also be started and stopped from the pause menu and from **Settings**, **Recording & Video**. The REC counter is part of the page: it never ends up in the video, and H hides it.

### Screen: what you see

It films the view you are flying in, view changes included, without HUD, menus or the zoom window. The game draws at its own pace, and right after each image the recorder takes the ones it needs, one per 1/30 or 1/60 of a second (or all of them with Native), and hands them to the hardware encoder through WebCodecs. If the encoder falls behind, it skips an image of the video, never one of the game. Time spent in the menu is left out.

The file is saved as soon as you stop, or by itself at the time limit, without needing a click: into the folder you chose (Chrome and Edge on a computer) if the browser still allows it, otherwise to your downloads. The last video can be saved again from Settings until you record another one.

### Drone: director mode

While you fly the game only writes numbers to a preallocated buffer, 60 rows a second: position and attitude of every plane, control surfaces, show clock, tracers, missiles and explosions. Nothing is read back from the graphics card, so the frame rate stays where it was.

Then open the menu and choose **Watch the clip from the drone** (not while in combat):

- **Free drone**: WASD and Q/E or the sticks to move, mouse or right stick to look, wheel or triggers to zoom, with inertia, and a switch that keeps the plane framed. The flight of the drone is kept and is what gets exported
- **Automatic**: fly-bys, elastic chase, orbits and shots from ahead, always the same for the same clip
- play, pause, seek, 0.25×, 0.5×, 1×, 2×, and H to hide the bar

**Export video** draws the clip frame by frame and encodes it with WebCodecs (H.264 in MP4, VP9 where H.264 is missing), so the file has exactly the chosen frame rate even on a slow computer. Browsers without WebCodecs fall back to recording the canvas in real time. Under **Settings**, **Recording & Video** the screen and the drone each have their own bitrate (4, 8, 16 or 24 Mbps), frame rate (30, 60 or native), resolution (720p, 1080p or native), time limit (30 s to 5 min) and place to save: downloads, or in Chrome and Edge on a computer a folder of your choice. Videos have no sound.

## Fly with a friend

1. Open **Multiplayer**, pick the room rules (time, wind, clouds, flight model, weapons, take-off, mid-air collisions, number of pilots) and create the room.
2. Copy the invite link and send it.
3. Your friend opens it, types a name and presses **Join**.

The creator can change the rules at any time and everyone follows at once. If the creator leaves, the room stays open and the next pilot takes over; the link keeps working.

### Matches

A room is free flight by default: fly, shoot and score with no timer, for as long as you like. Whenever you want, the host can set up a deathmatch:

- everyone for themselves, two teams or three, with any number of pilots on each side (2v1 works too). Teams are dealt evenly; the host can move anyone, and each pilot can switch team before the start
- 3, 5 or 10 minutes with endless lives. Most kills wins and points break a tie
- no friendly fire and no missile lock on your own team
- whoever joins late goes to the smallest team. If someone leaves, their kills still count, and if the host leaves the match carries on
- the result goes out once, from the host, so everyone sees the same table. Then a rematch, or back to free flight in the same room

### How it connects

There is no peer-to-peer connection and no WebRTC, so pilots never learn each other's IP address. Everyone opens a secure WebSocket (WSS) to the same public MQTT relay and talks through it.

- The 8-character room code is turned into an AES-GCM key and a random-looking channel name with PBKDF2. The code itself is never sent to the relay, which only carries encrypted bytes. Like any website, the relay does see the address of whoever connects to it.
- Every packet is authenticated, checked for type and range, protected against replay and rate limited. Malformed packets are dropped.
- Anyone who has the code can join and could send false positions or hits, so share the link only with people you want to fly with. Kills are declared by the pilot who was shot down and match rules come only from the host.
- Creating a room opens every relay at once and picks the one that echoes a message fastest. The first letter of the code tells the others which relay it was. A ping between two pilots crosses the relay twice, so a distant relay costs double.
- Public relays accept about 10 packets a second from each pilot and drop the rest. So everything a pilot has to say travels together: each packet carries the latest position, in 62 bytes, plus any pending messages, and the game stays at 9 a second (`rate` in `config.js`).
- The relays are free public ones, with no uptime promise. To use your own, put its `wss://` address in `config.js` and in the `connect-src` rule at the top of `index.html`.

## Files

| File | Contents |
| --- | --- |
| `config.js` | relay addresses and packet rate |
| `i18n.js` | every text, in English and Italian |
| `store.js` | saved settings, validated when read |
| `match.js` | teams, match clock, scores and results |
| `dualsense.js` | optional PS5 adaptive triggers and light bar over WebHID |
| `replay.js` | flight recorder, playback, free drone and automatic cameraman |
| `video.js` | MP4 writer, encoding, saving to a folder or to the downloads |
| `suoni.js` | the recorded overheating sound (`audio/overheat.mp3`), generated |
| `sim.js` | flight physics and plane data |
| `instruments.js` | dials, on screen and in the cockpit |
| `cockpit.js` | cockpit interiors |
| `planes.js` | 3D plane models |
| `terra.js` | precomputed height map and 3D cloud noise |
| `ferrovia.js` | railway: track, timetable, trains and their collisions |
| `monumenti.js` | railway models, stations and landmarks |
| `calcio.js` | football match: plays, player movement, clock and score, all from the show clock |
| `cinema.js` | sky, terrain materials, air, clouds, motion blur |
| `life.js` | people, trees, houses, stands |
| `scene.js` | worlds, objects, effects, final image |
| `audio.js` | sounds, generated on the fly, apart from the overheating gun |
| `relay.js` | small MQTT client over WSS |
| `net.js` | rooms, encryption, packet checks |
| `game.js` | controls, instructor, interface |

The page runs under a strict Content Security Policy: only its own scripts, styles and fonts, and no connection other than the relays.

There is no build step: serve the folder, for example with `python3 -m http.server`. Code comments are in Italian.

Add `#perf` to the address to see what each effect costs the graphics card. The terrain generator is in `strumenti/`.

The overheating sound is "minigun overheat" from the Freesound community, via Pixabay.

Included: [three.js](https://threejs.org) r128 (MIT) in `lib/`, and the Barlow and Saira fonts (SIL Open Font License) in `fonts/`.

The F22S uses the weight and size from its manual; motor power, stall, spin and battery life are estimates, so the real plane will feel different. This is a hobby project, not connected to the manufacturer.
