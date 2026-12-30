---
layout: card_post
title: Thinking in Dynamics
date: 2026-12-19 12:00:00+0900
description: Attractors, neural dynamics, and how physics, neuroscience, and AI connect.
cover_sketch: phase_cover
tags: dynamicalism attractors hopfield-networks neuro-ai
categories: research
references:
  - id: vangelder1995
    authors: "van Gelder, T."
    year: 1995
    title: "What Might Cognition Be, If Not Computation?"
    venue: "The Journal of Philosophy, 92(7), 345–381"
    url: "https://doi.org/10.2307/2941061"
  - id: khona2022
    authors: "Khona, M., & Fiete, I. R."
    year: 2022
    title: "Attractor and Integrator Networks in the Brain"
    venue: "Nature Reviews Neuroscience, 23, 744–766"
    url: "https://doi.org/10.1038/s41583-022-00642-0"
  - id: zhang1996
    authors: "Zhang, K."
    year: 1996
    title: "Representation of Spatial Orientation by the Intrinsic Dynamics of the Head-Direction Cell Ensemble: A Theory"
    venue: "Journal of Neuroscience, 16(6), 2112–2126"
    url: "https://doi.org/10.1523/JNEUROSCI.16-06-02112.1996"
  - id: kim2017
    authors: "Kim, S. S., Rouault, H., Druckmann, S., & Jayaraman, V."
    year: 2017
    title: "Ring Attractor Dynamics in the Drosophila Central Brain"
    venue: "Science, 356(6340), 849–853"
    url: "https://doi.org/10.1126/science.aal4835"
  - id: hopfield1982
    authors: "Hopfield, J. J."
    year: 1982
    title: "Neural Networks and Physical Systems with Emergent Collective Computational Abilities"
    venue: "Proceedings of the National Academy of Sciences, 79(8), 2554–2558"
    url: "https://doi.org/10.1073/pnas.79.8.2554"
  - id: lecun2006
    authors: "LeCun, Y., Chopra, S., Hadsell, R., Ranzato, M., & Huang, F. J."
    year: 2006
    title: "A Tutorial on Energy-Based Learning"
    venue: "Predicting Structured Data, MIT Press"
    url: "https://yann.lecun.com/exdb/publis/pdf/lecun-06.pdf"
  - id: ramsauer2021
    authors: "Ramsauer, H., Schäfl, B., Lehner, J., Seidl, P., Widrich, M., et al."
    year: 2021
    title: "Hopfield Networks Is All You Need"
    venue: "International Conference on Learning Representations (ICLR)"
    url: "https://arxiv.org/abs/2008.02217"
cuts:
  - title: How does a brain think?
    sketch: dynamicalism
    sketch_alt: Contrast between a static one-shot input-output map and a continuous state trajectory evolving in time
    caption: Static input-output map (left) vs. a continuous state trajectory v(t) (right). Click the right panel to drop a new state.
    refs: [vangelder1995]
    detail: |
      For a long time, cognitive science modeled thinking after digital computers: discrete symbols updated by rules.

      *Dynamicalism* starts from the physical brain itself. Billions of neurons fire together, and the population state keeps evolving continuously in time.

      In this view, a thought is a trajectory shaped by the circuit and its environment.

  - title: Attractors in the brain
    sketch: brain_ring
    sketch_alt: Ring of neurons tracking the heading direction of a rotating fruit fly
    caption: A ring of 16 neurons tracking a fruit fly's heading angle with a moving bump of activity. Click around the ring to turn.
    refs: [khona2022, zhang1996, kim2017]
    detail: |
      If neural activity keeps changing, how does the brain hold onto a memory or a sense of direction?

      Dynamical systems get stability from **attractors**, regions of state space that nearby trajectories fall into. Discrete attractors hold distinct memories or choices; continuous ones, like lines or rings, let activity slide smoothly without decaying.

      In the fruit fly brain, a ring of neurons holds a bump of activity that rotates as the fly turns, keeping track of its heading even in the dark.

  - title: The classical Hopfield network
    sketch: hopfield
    sketch_alt: 9 symmetric binary neurons synced with a 3x3 pattern relaxing into H as energy drops
    caption: A 9-neuron symmetric network relaxing from a random state into the stored pattern H as energy E(σ) drops. Click to randomize.
    refs: [hopfield1982]
    detail: |
      In 1982, John Hopfield wrote down a simple circuit that builds attractors automatically. Binary neurons ($+1$ or $-1$) are connected with symmetric weights $W_{ij} = W_{ji}$, and each neuron flips to agree with its neighbors.

      Because the weights are symmetric, the network has a global energy, $E(\sigma) = -\frac{1}{2}\sigma^\top W \sigma$.

      Every update either keeps the energy the same or lowers it, so the state always settles into a local minimum.

  - title: Associative memory
    sketch: recall
    sketch_alt: Double-well energy curve with a masked pixel cue recovering into a clean cat or house as the marble rolls downhill
    caption: A masked cue rolling down a double-well energy curve to recover either the cat or house pattern. Click on the slope to drop a new cue.
    refs: [hopfield1982]
    detail: |
      Standard computer memory retrieves data by address: pass an index, get back what sits in that slot.

      A Hopfield network retrieves by content. Once the weights $W$ place stored patterns at the bottoms of energy valleys, you can initialize the network with a noisy or partially masked pattern and let it run.

      As the state rolls downhill into the nearest valley, the noise disappears and the missing pieces fill in.

  - title: Inference as energy minimization
    sketch: descent
    sketch_alt: Points descending along negative gradients across two-dimensional energy contour rings
    caption: Iterative descent from an initial cue v₀ along −∇E(v) toward one of two energy minima. Click anywhere to drop a new point.
    refs: [lecun2006, ramsauer2021]
    detail: |
      The same energy picture extends beyond memory. Perception, pattern completion, and reasoning can all be framed as searching for an internal state that minimizes an energy given an observation.

      Given an input, the system iteratively relaxes toward a state consistent with both the cue and what it has learned.

      Modern Hopfield networks showed that one step of Transformer attention is mathematically the same as one step of energy minimization, connecting these classical physics models directly to deep learning.

  - title: AI, brain, and physics
    sketch: triangle
    sketch_alt: Minimal triangle connecting Brain, AI, and Physics around attractor dynamics
    caption: Attractor dynamics connecting neuroscience, AI, and physics.
    detail: |
      Physics gives the language of attractors, dynamics, and fields. Neuroscience gives real biological circuits that compute this way. AI gives trainable networks where we can watch attractors and representations form during learning.

      My research sits in the middle of this triangle, around *attractor dynamics*. On this blog, I write down the ideas and questions that come up there.
---
