---
layout: card_post
title: Thinking in Dynamics
date: 2026-12-19 12:00:00+0900
description: Neural dynamics, attractors, and the shared structure of physics, neuroscience, and AI.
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
    sketch_alt: Contrast between a one-shot input-output mapping and a continuous state trajectory evolving in time
    caption: One-shot input-output mapping (left) vs. a continuous state trajectory v(t) (right). Click the right panel to initialize a new state.
    refs: [vangelder1995]
    detail: |
      Classical cognitive science modeled cognition as symbolic computation: discrete states transformed step by step under fixed rules.

      *Dynamicalism* starts from the physical system itself. A brain is a network of coupled neurons whose population activity evolves continuously in time.

      Cognition then takes the form of a trajectory in state space, driven by internal dynamics and external input.

  - title: Attractors in the brain
    sketch: brain_ring
    sketch_alt: Ring attractor of 16 neurons tracking the heading orientation of a fruit fly
    caption: Ring attractor of 16 neurons tracking a fruit fly's heading via a localized activity bump. Click around the ring to steer.
    refs: [khona2022, zhang1996, kim2017]
    detail: |
      If neural population activity is always evolving, how does the brain maintain a persistent memory or an internal sense of heading?

      In dynamical systems, stability arises from **attractors**: regions of state space toward which nearby trajectories converge. Discrete fixed-point attractors store distinct memories or decisions, whereas continuous attractors form low-dimensional manifolds, such as lines or rings, along which activity can shift smoothly.

      A well-studied example is the *Drosophila* head-direction circuit. A ring of neurons sustains a localized bump of activity that rotates with the fly's turns, tracking its orientation even in darkness.

  - title: The classical Hopfield network
    sketch: hopfield
    sketch_alt: Nine binary units with symmetric weights relaxing asynchronously into H as energy decreases
    caption: Nine binary units with symmetric weights relaxing asynchronously into the stored pattern H as E(σ) decreases. Click to randomize.
    refs: [hopfield1982]
    detail: |
      In 1982, John Hopfield introduced a recurrent network model that exhibits emergent fixed-point attractors. Binary units $\sigma_i \in \{-1, +1\}$ interact through symmetric weights $W_{ij} = W_{ji}$ with zero self-coupling ($W_{ii} = 0$).

      Updated asynchronously, each unit aligns its sign with the weighted sum of its inputs. Because $W$ is symmetric, the dynamics admit a global energy function, $E(\sigma) = -\frac{1}{2}\sigma^\top W \sigma$.

      Every update is guaranteed not to increase $E(\sigma)$, forcing the network to converge to a local minimum.

  - title: Associative memory
    sketch: recall
    sketch_alt: Corrupted cue relaxing downhill on a double-well energy landscape into a stored cat or house pattern
    caption: A corrupted cue relaxing downhill on a double-well energy landscape into the nearest stored pattern. Click along the curve to drop a cue.
    refs: [hopfield1982]
    detail: |
      Conventional computer memory is address-based: retrieval requires knowing where data is stored.

      A Hopfield network implements **content-addressable** (associative) memory. When $W$ is structured so that target patterns form local minima of $E(\sigma)$, each stored memory acquires a surrounding *basin of attraction*.

      Initialized from a noisy or partially masked cue inside that basin, the network relaxes downhill and recovers the complete pattern.

  - title: Inference as energy minimization
    sketch: descent
    sketch_alt: Iterative descent from an initial state along negative energy gradients toward two local minima
    caption: Iterative descent from an initial state v₀ along −∇E(v) toward one of two local energy minima. Click anywhere to place a new starting point.
    refs: [lecun2006, ramsauer2021]
    detail: |
      This energy-based view extends well beyond memory recall. Perception, completion, and structured inference can each be framed as finding an internal state that minimizes an energy function conditioned on an observation.

      Given an observation, the system iteratively settles toward an internal state consistent with both the input and its learned parameters.

      Continuous modern Hopfield networks sharpened this link to deep learning, showing that Transformer attention is mathematically equivalent to a single update step on a smooth energy landscape.

  - title: AI, brain, and physics
    sketch: triangle
    sketch_alt: Triangle linking physics, neuroscience, and AI around attractor dynamics
    caption: Attractor dynamics linking physics, neuroscience, and AI.
    detail: |
      Physics provides the mathematical language of energy landscapes, attractors, and collective dynamics. Neuroscience offers concrete biological circuits that compute through these mechanisms. AI supplies trainable networks in which attractor geometry and representations emerge directly from learning.

      My research sits at the intersection of these three views, centered on **attractor dynamics**. This blog is a collection of notes on the ideas and open problems I work through along the way.
---
