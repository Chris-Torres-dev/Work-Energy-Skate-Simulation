# Rail Lab · Work and Energy

How fast do you have to launch to clear a two-meter rail? Rail Lab is an interactive version of my physics final project. Change the incline, friction, mass and starting speed, then follow a skater's energy from launch to the end of the slide.

![Rail Lab paused mid-slide with speed, distance and energy readings](assets/rail-lab.png)

## Run locally

Download the repository as a ZIP, extract it and open **index.html** in a modern browser. The simulation runs offline using JavaScript and inline SVG. No build step or account is required.

## Try an experiment

1. Launch with the default settings. The rider starts with **750 J** of kinetic energy.
2. Pause or drag the timeline. Watch the energy bar split into motion, gravitational potential energy and heat.
3. Lower the speed from 5 to 4 m/s. The rider stops before the end of the rail.
4. Double the mass. Can you explain why the stopping distance stays the same?

Switch to **Challenge** for four questions with worked explanations. Switching back restores your experiment.

## Model

The skater and board slide as a single mass on a straight uphill rail. The simulation ends at the tip or at the first stop. It ignores air drag, wheel rotation and any push after launch. The drawing scales the rail to fit the screen.

At distance $s$ along the rail, the energy balance is

$$
\frac{1}{2}mv_0^2 = \frac{1}{2}mv^2 + mgs\sin\theta + \mu mgs\cos\theta
$$

The minimum launch speed for length $L$ is $\sqrt{2gL(\sin\theta+\mu\cos\theta)}$. With the default settings the threshold is approximately **4.56 m/s**.

[physics.js](physics.js) calculates motion and energy directly from elapsed time. [script.js](script.js) draws the scene, updates the controls and runs the quiz.
