---
title: 'One ESP32, eight spools, two legs per filament move'
description: 'ESP32 firmware written for eight filament spools on a Bambu Lab printer over MQTT: two sensors per move, a shared TMC2209 step bus, and why unloading needs both.'
pubDate: 2026-09-27
tags: ['esp32', 'firmware', 'cpp', '3d-printing', 'bambu-lab', 'mqtt', 'platformio']
---

A Bambu Lab printer will run one spool at a time from its external feed. [AMS-X](/projects/ams-x) is the box
that decides which spool that is. It's designed for eight modules, each with a stepper and a
filament sensor, plus a server that tells them when to swap. Four of the motors turn on my desk so
far, and none are mounted yet. [The protocol side I wrote up
already](/writing/driving-a-bambu-lab-printer-over-mqtt). This post is the firmware.

Feeding filament sounds like one operation. You turn the motor until the filament arrives. It
took me a while to see that it is two, because pulling filament back out has nowhere natural to
stop.

## Why a filament move needs two sensors

Each module has its own filament sensor a few centimeters past the spool. The printer has its
own, at the inlet. A load runs the filament past the first and into the second:

```cpp
bool Module::crossed() {
    return this->job == Job::LOAD ? this->sensedFilament() : !this->sensedFilamentInPrinter();
}

bool Module::arrived() {
    return this->job == Job::LOAD ? this->sensedFilamentInPrinter() : !this->sensedFilament();
}
```

`crossed()` is the module's own sensor. `arrived()` is the printer's. Unload walks the same two
checkpoints in reverse.

The two legs get different timeouts.

## Unloading is the direction that needs the module's sensor

Loading has an end I did not have to invent. Push filament forward and the printer's own sensor
eventually sees it, and the move stops there.

Pulling has nothing like that. The printer's sensor going quiet says the filament has left the
printer. It does not say the filament is clear of the module, and that is what I need to know
before energizing a different spool. Without a sensor at the module an unload is a guess:
retract some number of steps that ought to be enough, and hope nobody re-routed the tube. With
one it's a condition: run the motor backwards until the module's own sensor lets go.

So the sensor is there for the pull, but it also gives the push an early checkpoint I hadn't
planned for. If filament has not reached the module's own sensor within
`ENGAGE_TIMEOUT_MS`, something is wrong at the spool: it's empty, or jammed, or snapped
somewhere I can't see. The second leg is bounded by `LOAD_TIMEOUT_MS` instead, because the
distance from the module to the printer depends on how the tube was routed.

One operation with one timeout would have left a single error: the motor turned for five seconds
and no filament arrived. That could be an empty spool, a jam, a bad sensor, a tube that fell off
or the wrong module engaged. One timeout, five causes, and me walking over to look.

## Keeping MQTT alive while a stepper runs

One ESP32 is meant to run all eight modules and the MQTT connection. A load takes seconds. If the move
blocked, the connection would go quiet for the length of it, the broker would time out the
keep-alive, and the server would lose the board mid-swap.

So a move is advanced in bursts:

```cpp
bool Module::tick() {
    if (this->job == Job::NONE) return false;

    for (int i = 0; i < Constants::STEPS_PER_TICK; ++i) {
        if (this->arrived()) { this->stop(); return false; }
        // ... timeout checks ...
        this->pulse();
    }
    return true;
}
```

`tick()` fires a hundred step pulses and returns whether the move is still running. The MQTT
loop calls it once per pass and shortens its own yield while something is moving, so the
connection gets serviced between bursts and stays up through the whole load.

## Driving eight stepper motors from one ESP32

Step and direction are shared across the cluster. Every module sees every pulse. The only thing
deciding which motor turns is that module's own enable pin, asserted for the length of a move
and released the moment it ends.

That is eight driver enables instead of sixteen step and direction lines.

The TMC2209's enable is active low, so parked is `HIGH`. I have written `digitalWrite(pin, LOW)`
meaning "off" more times than I want to admit.

## Validating a GPIO pin map that arrives over MQTT

The pin map comes from MQTT. The server sends which GPIO drives which module, and the board
wires itself up from that message.

Which means a wrong message can brick the run. GPIO 6 through 11 are the SPI flash on this
board; reconfigure them and the program you are running stops existing. GPIO 0 is boot
strapping, 1 and 3 are the UART console.

```cpp
static bool pinReserved(int pin) {
    if (pin == 0) return true;              // boot strapping
    if (pin == 1 || pin == 3) return true;  // UART0 console
    if (pin >= 6 && pin <= 11) return true; // SPI flash: reconfiguring these bricks the run
    return false;
}
```

A refused pin raises a fault, the board keeps running, and the fault shows up in the next status
report.

## What is not finished

`Module::sensedFilament()` returns `false`. The sensor is configured and pulled up, but nothing
reads it yet, and that costs more going backwards than forwards. On a load it only means the
first leg is a timer rather than a real check. On an unload `arrived()` is `!sensedFilament()`,
which is `true` the first time it is evaluated, so `tick()` stops before it pulses once and the
motor never turns. So unload doesn't work yet.

Wi-Fi credentials and the broker address are compile-time constants. They are out of git now, in
an untracked header, but moving the board to another network still means a rebuild.

Next is four slots that swap without me touching anything, then eight, and a video of it next
to this post.

[Source on GitHub](https://github.com/Amsozzer1/AMS-Firmware), MIT licensed. The firmware is
about a thousand lines of C++17 on PlatformIO.
