---
layout: card_post
title: Thinking in Dynamics
date: 2026-12-19 12:00:00+0900
description: From how the brain thinks to the space where AI, neuroscience, and physics meet.
cover_sketch: phase_cover
tags: dynamicalism attractors hopfield-networks neuro-ai
categories: research
cuts:
  - title: How does a brain think?
    sketch: dynamicalism
    sketch_alt: Contrast between a static one-shot input-output map and a continuous state trajectory evolving in time
    sketch_hint: click right side to drop a state
    summary: >
      How does a physical brain think and have conscious experience?
      Dynamicalism views the mind as a system moving continuously in time.
    detail: |
      How does a physical brain think, remember, and feel conscious? For a long time, the standard metaphor in cognitive science was a digital computer. In that view, thinking is mostly about manipulating static symbols according to rules, one step after another.

      *Dynamicalism* starts from a different picture. A brain is a physical system made of billions of coupled neurons whose activity is always changing. Instead of asking what static symbol sits in memory, dynamicalism asks how the whole population state moves through space over time.

      From this point of view, a thought is not a still photograph stored in a file. It is a trajectory unfolding in time, shaped by the interactions between neurons and the world around them.

  - title: Attractors in the brain
    sketch: brain_ring
    sketch_alt: Ring of neurons tracking the heading direction of a rotating fruit fly
    sketch_hint: click around the ring
    summary: >
      If neural activity is always moving, how does anything stay stable?
      The brain relies on attractors.
    detail: |
      If neural activity is constantly changing, a natural question comes up right away. How does the brain hold onto anything steadily, like a memory or a sense of direction, even when sensory input disappears or noise creeps in?

      In dynamical systems, stability comes from *attractors*, regions of state space that nearby trajectories are pulled into. Some attractors are isolated points that hold distinct choices or memories. Others are continuous shapes, like a line or a ring, where activity can slide smoothly without decaying.

      A clean biological example is the head-direction system in fruit flies. A ring of neurons maintains a localized bump of activity that rotates around the ring as the fly turns, letting it keep track of its heading even in total darkness.

  - title: The classical Hopfield network
    sketch: hopfield
    sketch_alt: 9 symmetric binary neurons synced with a 3x3 pattern relaxing into H as energy drops
    sketch_hint: click to randomize
    summary: >
      John Hopfield showed how a simple network of symmetric connections creates stable attractors automatically.
    detail: |
      In 1982, John Hopfield wrote down a simple mathematical model of how a neural circuit can build attractors. Take a set of binary neurons that are either on or off, $+1$ or $-1$, and connect every pair with a symmetric weight $W_{ij} = W_{ji}$.

      Each neuron looks at the weighted sum of its neighbors and flips to match the sign. Because the connections are symmetric, you can write down a single global number called the *energy*, $E(\sigma) = -\frac{1}{2}\sigma^\top W \sigma$.

      Every time a neuron updates, this energy can only stay the same or go down. The network cannot wander forever. It has to settle into a local minimum of the energy, which is an attractor.

  - title: Associative memory
    sketch: recall
    sketch_alt: Double-well energy curve with a masked pixel cue recovering into a clean cat or house as the marble rolls downhill
    sketch_hint: click on the slope
    summary: >
      When memories sit at the bottom of energy valleys, the network can recall the whole pattern from a noisy or partial cue.
    detail: |
      That simple energy picture gives rise to *associative memory*. A normal computer retrieves data by address: you give it a memory slot number and it hands back whatever is stored there.

      A Hopfield network retrieves data by content instead. By choosing the weights $W$ so that stored patterns sit at the bottoms of separate energy valleys, you can drop the network into a blurry or half-covered version of a pattern and just let it run.

      As the state rolls downhill into the nearest valley, the missing pixels fill themselves in and the noise disappears. Remembering becomes the same thing as letting a physical system relax.

  - title: Inference as energy minimization
    sketch: descent
    sketch_alt: Points descending along negative gradients across two-dimensional energy contour rings
    sketch_hint: click to drop a point
    summary: >
      Associative recall is one case of a broader idea: inference as rolling downhill on an energy landscape.
    detail: |
      Once you think of recall as rolling downhill, it is hard to stop at memory alone. Perception, filling in missing information, and even reasoning can be viewed in the same way: given an observation, the network searches for an internal state that minimizes an energy function.

      In this view, inference does not have to happen in a single rigid forward pass. The system iteratively settles toward a state that is consistent with both the incoming cue and what it has already learned.

      This idea also connects directly to modern AI. Recent work on modern Hopfield networks showed that one step of Transformer attention is mathematically the same as one step of energy minimization, linking classical physics models straight to today's deep networks.

  - title: AI, brain, and physics
    sketch: triangle
    sketch_alt: Minimal triangle connecting Brain, AI, and Physics with bidirectional flow
    summary: >
      Physics, neuroscience, and AI are often studied separately, yet they keep meeting on the same dynamical ground.
    detail: |
      Put all of this together, and three fields that are usually studied in separate buildings start to look like three angles on the same question.

      Physics gives us the language of attractors, dynamical systems, and fields. Neuroscience shows us real biological circuits that actually compute with those dynamics in living animals. AI gives us flexible, trainable networks where we can watch how representations and attractors form through learning.

      My own research sits right in the middle of this triangle. On this blog, I want to walk through the ideas and puzzles that live at this intersection, one piece at a time.
---
