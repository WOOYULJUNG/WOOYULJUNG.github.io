---
layout: card_post
title: Thinking in Dynamics
date: 2026-12-19 12:00:00+0900
description: From how the brain thinks to the space where AI, neuroscience, and physics meet.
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
    sketch_hint: click right side to drop a state
    refs: [vangelder1995]
    summary: >
      How does a physical brain think and have conscious experience?
      Dynamicalism views the mind as a system moving continuously in time.
    detail: |
      How does a physical brain think, remember, and feel conscious? For a long time, the standard metaphor in cognitive science was a digital computer. In that view, thinking is mostly about manipulating static symbols according to rules, one step after another.

      *Dynamicalism* starts from a different picture ([van Gelder, 1995](https://doi.org/10.2307/2941061)). A brain is a physical system made of billions of coupled neurons whose activity is always changing. Instead of asking what static symbol sits in memory, dynamicalism asks how the whole population state moves through space over time.

      From this point of view, a thought is not a still photograph stored in a file. It is a trajectory unfolding in time, shaped by the interactions between neurons and the world around them.

  - title: Attractors in the brain
    sketch: brain_ring
    sketch_alt: Ring of neurons tracking the heading direction of a rotating fruit fly
    sketch_hint: click around the ring
    refs: [khona2022, zhang1996, kim2017]
    summary: >
      If neural activity is always moving, how does anything stay stable?
      The brain relies on attractors.
    detail: |
      If neural activity is constantly changing, a natural question comes up right away. How does the brain hold onto anything steadily, like a memory or a sense of direction, even when sensory input disappears or noise creeps in?

      In dynamical systems, stability comes from *attractors*, regions of state space that nearby trajectories are pulled into ([Khona & Fiete, 2022](https://doi.org/10.1038/s41583-022-00642-0)). Some attractors are isolated points that hold distinct choices or memories. Others are continuous shapes, like a line or a ring, where activity can slide smoothly without decaying.

      A clean biological example is the head-direction system in *Drosophila* ([Zhang, 1996](https://doi.org/10.1523/JNEUROSCI.16-06-02112.1996); [Kim et al., 2017](https://doi.org/10.1126/science.aal4835)). A ring of neurons maintains a localized bump of activity that rotates around the ring as the fly turns, letting it keep track of its heading even in total darkness.

  - title: The classical Hopfield network
    sketch: hopfield
    sketch_alt: 9 symmetric binary neurons synced with a 3x3 pattern relaxing into H as energy drops
    refs: [hopfield1982]
    summary: >
      John Hopfield showed how a simple network of symmetric connections creates stable attractors automatically.
    detail: |
      In 1982, John Hopfield wrote down a simple mathematical model of how a neural circuit can build attractors ([Hopfield, 1982](https://doi.org/10.1073/pnas.79.8.2554)). Take a set of binary neurons that are either on or off, $+1$ or $-1$, and connect every pair with a symmetric weight $W_{ij} = W_{ji}$.

      Each neuron looks at the weighted sum of its neighbors and flips to match the sign. Because the connections are symmetric, you can write down a single global number called the *energy*, $E(\sigma) = -\frac{1}{2}\sigma^\top W \sigma$.

      Every time a neuron updates, this energy can only stay the same or go down. The network cannot wander forever. It has to settle into a local minimum of the energy, which is an attractor.

  - title: Associative memory
    sketch: recall
    sketch_alt: Double-well energy curve with a masked pixel cue recovering into a clean cat or house as the marble rolls downhill
    sketch_hint: click on the slope
    refs: [hopfield1982]
    summary: >
      When memories sit at the bottom of energy valleys, the network can recall the whole pattern from a noisy or partial cue.
    detail: |
      That simple energy picture gives rise to *associative memory* ([Hopfield, 1982](https://doi.org/10.1073/pnas.79.8.2554)). A normal computer retrieves data by address: you give it a memory slot number and it hands back whatever is stored there.

      A Hopfield network retrieves data by content instead. By choosing the weights $W$ so that stored patterns sit at the bottoms of separate energy valleys, you can drop the network into a blurry or half-covered version of a pattern and just let it run.

      As the state rolls downhill into the nearest valley, the missing pixels fill themselves in and the noise disappears. Remembering becomes the same thing as letting a physical system relax.

  - title: Inference as energy minimization
    sketch: descent
    sketch_alt: Points descending along negative gradients across two-dimensional energy contour rings
    sketch_hint: click to drop a point
    refs: [lecun2006, ramsauer2021]
    summary: >
      Associative recall is one case of a broader idea: inference as rolling downhill on an energy landscape.
    detail: |
      Once you think of recall as rolling downhill, it is hard to stop at memory alone. Perception, filling in missing information, and even reasoning can be viewed in the same way: given an observation, the network searches for an internal state that minimizes an energy function ([LeCun et al., 2006](https://yann.lecun.com/exdb/publis/pdf/lecun-06.pdf)).

      In this view, inference does not have to happen in a single rigid forward pass. The system iteratively settles toward a state that is consistent with both the incoming cue and what it has already learned.

      This idea also connects directly to modern AI. Work on modern Hopfield networks showed that one step of Transformer attention is mathematically the same as one step of energy minimization ([Ramsauer et al., 2021](https://arxiv.org/abs/2008.02217)), linking classical physics models straight to today's deep networks.

  - title: AI, brain, and physics
    sketch: triangle
    sketch_alt: Minimal triangle connecting Brain, AI, and Physics around attractor dynamics
    summary: >
      Physics, neuroscience, and AI are often studied separately, yet they keep meeting around attractor dynamics.
    detail: |
      Put all of this together, and three fields that are usually studied in separate buildings start to look like three angles on the same question.

      Physics gives us the language of attractors, dynamical systems, and fields. Neuroscience shows us real biological circuits that actually compute with those dynamics in living animals. AI gives us flexible, trainable networks where we can watch how representations and attractors form through learning.

      My own research sits right in the middle of this triangle, around *attractor dynamics*. On this blog, I want to walk through the ideas and puzzles that live at this intersection, one piece at a time.
---
